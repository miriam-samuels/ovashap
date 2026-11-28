"use client";

import { DotsThreeVertical, PencilSimple, Plus, Tag, Trash, Wallet } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { type PendingSave, useRemoveDestination, useRenameAddress, useRequestDestinationSave } from "@/api/destinations/destinations";
import { useCryptoAddresses } from "@/api/wallet/wallet";
import { SaveCodeScreen } from "@/components/destinations/save-code-screen";
import { FlowScreen } from "@/components/layout/flow-screen";
import { PinSheet } from "@/components/sell/pin-sheet";
import { useWallet } from "@/components/wallet/wallet-store";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { SelectField, TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { SectionLabel } from "@/components/ui/section-label";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { addressProblem, COINS, DEPOSIT_COINS, NETWORKS, type SavedAddress } from "@/content/wallet";
import { shortAddress } from "@/lib/activity";

const groupLabel = (address: Pick<SavedAddress, "coin" | "network">) => `${address.coin} · ${NETWORKS[address.network].full}`;

export function WithdrawalAddresses({ saved = false }: { saved?: boolean }) {
  const router = useRouter();
  const { addresses } = useWallet();
  const rename = useRenameAddress();
  const remove = useRemoveDestination();
  const [open, setOpen] = useState<SavedAddress | null>(null);
  const [renaming, setRenaming] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(saved ? "Address saved" : null);
  const groups = [...new Set(addresses.map((address) => `${address.coin}|${address.network}`))];

  useEffect(() => {
    if (saved) router.replace(ROUTES.addresses, { scroll: false });
  }, [saved, router]);

  const close = () => {
    setOpen(null);
    setRenaming(null);
    rename.reset();
    remove.reset();
  };
  const error = rename.error?.message ?? remove.error?.message;

  return (
    <FlowScreen
      back={ROUTES.profile}
      backHistory
      gap={5}
      title="Withdrawal addresses"
      description="Saved addresses show up when you withdraw. Adding one needs your PIN and an email code."
      pinFooter
      footer={
        <Button asChild size="xl" block hierarchy="subtle" leadingIcon={Plus}>
          <Link href={ROUTES.addAddress} replace>
            Add address
          </Link>
        </Button>
      }
    >
      {groups.length === 0 ? (
        <EmptyState icon={Wallet} title="No saved addresses yet">
          Save one here, or when you withdraw.
        </EmptyState>
      ) : null}
      {groups.map((group) => {
        const list = addresses.filter((address) => `${address.coin}|${address.network}` === group);
        return (
          <section key={group} aria-label={groupLabel(list[0])} className="flex flex-col gap-2">
            <SectionLabel>{groupLabel(list[0])}</SectionLabel>
            <ul className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
              {list.map((address) => (
                <li key={address.id}>
                  <button
                    type="button"
                    onClick={() => setOpen(address)}
                    aria-label={`${address.label}, ${shortAddress(address.address)}: options`}
                    className="flex w-full items-center gap-3 py-3.25 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
                  >
                    <IconTile icon={Wallet} tone="neutral" size="md" />
                    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-label-md font-semibold text-text-strong">{address.label}</span>
                      <span className="text-paragraph-xs text-text-sub">{shortAddress(address.address)}</span>
                    </span>
                    <DotsThreeVertical aria-hidden weight="bold" className="size-5 shrink-0 text-text-sub" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      <BottomSheet
        open={open !== null}
        onOpenChange={(next) => !next && close()}
        title={open?.label ?? ""}
        description={<span className="break-all">{open?.address}</span>}
      >
        {renaming === null ? (
          <div className="flex flex-col gap-1">
            <button type="button" onClick={() => setRenaming(open?.label ?? "")} className="flex items-center gap-3 rounded-lg py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
              <IconTile icon={PencilSimple} tone="primary" size="md" />
              <span className="text-label-md font-semibold text-text-strong">Rename</span>
            </button>
            <button
              type="button"
              disabled={remove.isPending}
              onClick={() => {
                if (!open) return;
                remove.mutate(open.id, {
                  onSuccess: () => {
                    close();
                    setToast("Address deleted");
                  },
                });
              }}
              className="flex items-center gap-3 rounded-lg py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <IconTile icon={Trash} tone="error" size="md" />
              <span className="text-label-md font-semibold text-error-base">Delete</span>
            </button>
          </div>
        ) : (
          <form
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              if (!open || !renaming.trim()) return;
              rename.mutate({ id: open.id, expectedLabel: open.label, label: renaming.trim() }, { onSuccess: close });
            }}
          >
            <TextField label="Label" leadingIcon={Tag} autoFocus value={renaming} onChange={(event) => setRenaming(event.target.value)} />
            <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!renaming.trim() || rename.isPending} loading={rename.isPending}>
              Save
            </Button>
          </form>
        )}
        {error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {error}
          </p>
        ) : null}
      </BottomSheet>
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast ?? ""} placement="screen" />
    </FlowScreen>
  );
}

const PAIRS = DEPOSIT_COINS.flatMap((coin) => COINS[coin].networks.map((network) => ({ coin, network })));

export function AddAddress() {
  const router = useRouter();
  const { addresses } = useWallet();
  const own = (useCryptoAddresses().data ?? []).flatMap((item) => (item.address ? [item.address] : []));
  const requestSave = useRequestDestinationSave();
  const [pair, setPair] = useState(`${PAIRS[0].coin}|${PAIRS[0].network}`);
  const [address, setAddress] = useState("");
  const [label, setLabel] = useState("");
  const [pinning, setPinning] = useState(false);
  const [pending, setPending] = useState<PendingSave>();
  const chosen = PAIRS.find((entry) => `${entry.coin}|${entry.network}` === pair) ?? PAIRS[0];
  const value = address.trim();
  const twin = addresses.find((saved) => saved.network === chosen.network && saved.address === value);
  const problem = addressProblem(chosen.network, value, own) ?? (twin ? `You’ve already saved this address as ${twin.label}.` : undefined);
  const valid = Boolean(value) && !problem && Boolean(label.trim());

  if (pending) {
    return (
      <SaveCodeScreen
        pending={pending}
        back={ROUTES.addAddress}
        onBack={() => setPending(undefined)}
        title="Confirm the new address"
        description={(email) => `To save ${label.trim()}, enter the 6-digit code we sent to ${email}.`}
        action="Save address"
        onSaved={() => router.replace(`${ROUTES.addresses}?saved=1`)}
      />
    );
  }
  return (
    <FlowScreen
      back={ROUTES.addresses}
      title="Add address"
      description="Use an address on the network you pick only."
      pinFooter
      onSubmit={() => {
        if (!valid) return;
        setPinning(true);
      }}
      footer={
        <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!valid}>
          Continue
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <SelectField
          label="Coin and network"
          value={pair}
          onChange={(event) => setPair(event.target.value)}
          options={PAIRS.map((entry) => ({ value: `${entry.coin}|${entry.network}`, label: `${entry.coin} · ${NETWORKS[entry.network].full}` }))}
        />
        <TextField
          label="Address"
          autoComplete="off"
          spellCheck={false}
          placeholder={`Paste a ${NETWORKS[chosen.network].short} address`}
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          error={problem}
        />
        <TextField label="Label" leadingIcon={Tag} placeholder="e.g. My Binance" value={label} onChange={(event) => setLabel(event.target.value)} />
      </div>
      <PinSheet
        open={pinning}
        onOpenChange={setPinning}
        summary={`Confirm saving ${label.trim() || "this address"} for ${chosen.coin}.`}
        onPin={(pin) =>
          requestSave
            .mutateAsync({ target: { crypto: { label: label.trim(), coin: chosen.coin, network: chosen.network, address: value } }, pin })
            .then(setPending)
        }
      />
    </FlowScreen>
  );
}
