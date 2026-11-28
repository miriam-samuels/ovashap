"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { type PendingSave, useRequestDestinationSave } from "@/api/destinations/destinations";
import { SaveCodeScreen } from "@/components/destinations/save-code-screen";
import { EMPTY_PAYOUT, type PayoutForm, PayoutFields, usePayoutCheck } from "@/components/payout/payout-fields";
import { PinSheet } from "@/components/sell/pin-sheet";
import { useWallet } from "@/components/wallet/wallet-store";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { accountLabel, FIAT_LABELS, FIATS } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";

const CURRENCY_OPTIONS = FIATS.map((currency) => ({ value: currency, label: FIAT_LABELS[currency] }));

export function AddPayoutAccount({ currency: initialCurrency }: { currency: Fiat }) {
  const router = useRouter();
  const { payoutAccounts } = useWallet();
  const [currency, setCurrency] = useState<Fiat>(initialCurrency);
  const [form, setForm] = useState<PayoutForm>(EMPTY_PAYOUT);
  const [pinning, setPinning] = useState(false);
  const [pending, setPending] = useState<PendingSave>();
  const check = usePayoutCheck(currency, form);
  const requestSave = useRequestDestinationSave();

  if (pending) {
    return (
      <SaveCodeScreen
        pending={pending}
        back={ROUTES.addPayoutAccount(currency)}
        onBack={() => setPending(undefined)}
        title="Check your email"
        description={(email) => `Enter the 6-digit code we sent to ${email} to finish saving this account.`}
        action="Save account"
        onSaved={() => router.replace(`${ROUTES.payoutAccounts}?saved=${currency}`)}
      />
    );
  }

  const replaces = payoutAccounts.flatMap((account) => (account.currency === currency && account.id ? [account.id] : []));

  return (
    <FlowScreen
      back={ROUTES.payoutAccounts}
      title="Add a payout account"
      description="We’ll check the account with the bank before saving it."
      pinFooter
      onSubmit={() => {
        if (!check.valid) return;
        setPinning(true);
      }}
      footer={
        <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!check.valid}>
          Continue
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className="text-label-sm font-medium text-text-strong">Currency</span>
          <SegmentedControl
            label="Currency"
            track="layer"
            className="self-start"
            options={CURRENCY_OPTIONS}
            value={currency}
            onValueChange={(next) => {
              setCurrency(next);
              setForm(EMPTY_PAYOUT);
            }}
          />
        </div>
        <PayoutFields currency={currency} form={form} onChange={setForm} check={check} roomy />
      </div>
      <PinSheet
        open={pinning}
        onOpenChange={setPinning}
        summary={`Confirm saving ${accountLabel(check.account)} as your ${currency} account.`}
        onPin={(pin) => requestSave.mutateAsync({ target: { bank: check.account }, pin }).then((next) => setPending({ ...next, replaces }))}
      />
    </FlowScreen>
  );
}
