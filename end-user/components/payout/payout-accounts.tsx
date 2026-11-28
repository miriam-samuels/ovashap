"use client";

import { ArrowsClockwise, Bank, Plus, Trash } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useRemoveDestination } from "@/api/destinations/destinations";
import { BankCard } from "@/components/payout/bank-card";
import { FlowScreen } from "@/components/layout/flow-screen";
import { useWallet } from "@/components/wallet/wallet-store";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { accountLabel, FIAT_LABELS, FIAT_NAMES, FIATS, type PayoutAccount } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";

export function PayoutAccounts({ saved }: { saved?: Fiat }) {
  const router = useRouter();
  const { payoutAccounts } = useWallet();
  const remove = useRemoveDestination();
  const [removing, setRemoving] = useState<PayoutAccount | null>(null);
  const [toast, setToast] = useState<Fiat | null>(saved ?? null);
  useEffect(() => {
    if (saved) router.replace(ROUTES.payoutAccounts, { scroll: false });
  }, [saved, router]);

  return (
    <FlowScreen
      back={ROUTES.profile}
      backHistory
      title="Payout accounts"
      description="One saved account per currency. Each sale pre-fills it, and you can still pay to a different account for a single sale."
    >
      {FIATS.map((currency) => {
        const account = payoutAccounts.find((entry) => entry.currency === currency);
        return (
          <section key={currency} aria-labelledby={`payout-${currency}`} className="flex flex-col gap-3">
            <h2 id={`payout-${currency}`} className="text-title-md font-semibold text-text-strong">
              {FIAT_LABELS[currency]}
            </h2>
            {account ? (
              <>
                <BankCard account={account} />
                <div className="flex gap-3">
                  <Button asChild hierarchy="subtle" leadingIcon={ArrowsClockwise} className="flex-1">
                    <Link href={ROUTES.addPayoutAccount(currency)} replace>
                      Replace
                    </Link>
                  </Button>
                  <Button hierarchy="soft-destructive" leadingIcon={Trash} className="flex-1" onClick={() => setRemoving(account)}>
                    Remove
                  </Button>
                </div>
              </>
            ) : (
              <NoAccount currency={currency} />
            )}
          </section>
        );
      })}

      <BottomSheet
        open={removing !== null}
        onOpenChange={(open) => !open && setRemoving(null)}
        title={`Remove your ${removing?.currency ?? ""} account?`}
        description={removing ? `${accountLabel(removing)} will be removed. Your next ${removing.currency} sale will ask you for an account.` : undefined}
        footer={
          <>
            <Button
              size="xl"
              block
              hierarchy="destructive"
              disabled={remove.isPending} loading={remove.isPending}
              onClick={() => {
                const ids = payoutAccounts.filter((a) => a.currency === removing?.currency && a.id).map((a) => a.id!);
                Promise.all(ids.map((id) => remove.mutateAsync(id))).then(() => setRemoving(null), () => undefined);
              }}
            >
              Remove account
            </Button>
            <Button size="xl" block hierarchy="subtle" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
          </>
        }
      >
        {remove.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {remove.error.message}
          </p>
        ) : null}
      </BottomSheet>
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={`${toast ?? ""} account saved`} placement="screen" />
    </FlowScreen>
  );
}

function NoAccount({ currency }: { currency: Fiat }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl bg-bg-surface px-5 py-6 text-center">
      <IconTile icon={Bank} tone="neutral" size="lg" />
      <p className="text-label-md font-semibold text-text-strong">No {FIAT_NAMES[currency]} account yet</p>
      <p className="text-paragraph-xs text-text-sub">Add one so {currency} sales are paid without typing your details each time.</p>
      <Button asChild leadingIcon={Plus}>
        <Link href={ROUTES.addPayoutAccount(currency)} replace>
          Add {currency} account
        </Link>
      </Button>
    </div>
  );
}
