"use client";

import { Scan, Tag, Wallet } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useRef, useTransition } from "react";
import { useCryptoAddresses } from "@/api/wallet/wallet";
import { useWallet } from "@/components/wallet/wallet-store";
import { useWithdraw } from "@/components/withdraw/withdraw-store";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { Switch } from "@/components/ui/switch";
import { ROUTES } from "@/constants/routes";
import { addressProblem, NETWORKS } from "@/content/wallet";
import { shortAddress } from "@/lib/activity";
import { cn } from "@/lib/cn";
import { ScreenLoader } from "@/components/ui/screen-loader";

export function WithdrawAddress() {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const wallet = useWallet();
  const { draft, update } = useWithdraw();
  const input = useRef<HTMLInputElement>(null);
  const own = (useCryptoAddresses().data ?? []).flatMap((item) => (item.address ? [item.address] : []));
  const typed = draft.address;
  const label = draft.label;

  const holding = wallet.holdings.find((item) => item.id === draft.holding);
  if (!holding) return <ScreenLoader />;
  const network = NETWORKS[holding.network];
  const saved = wallet.addresses.filter((address) => address.coin === holding.coin && address.network === holding.network);
  const fresh = typed.trim();
  const problem = addressProblem(holding.network, fresh, own);
  const valid = Boolean(fresh) && !problem;
  const ready = fresh ? valid && (!draft.save || Boolean(label.trim())) : Boolean(draft.addressId);

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) update({ address: text.trim() });
    } catch {
      input.current?.focus();
    }
  };

  return (
    <FlowScreen
      back={ROUTES.withdraw}
      gap={5}
      title="Where are you sending it?"
      description={`${holding.coin} on ${network.full}. Use an address on this network only.`}
      pinFooter
      onSubmit={() => {
        if (!ready) return;
        startNavigation(() => router.push(ROUTES.withdrawAmount));
      }}
      footer={
        <Button type="submit" size="xl" block className="disabled:bg-bg-subtle" disabled={!ready} loading={navigating}>
          Continue
        </Button>
      }
    >
      {saved.length > 0 ? (
        <>
          <p className="text-overline-sm font-semibold text-text-soft uppercase">Saved addresses</p>
          <div role="radiogroup" aria-label="Saved addresses" className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
            {saved.map((address) => {
              const selected = !fresh && draft.addressId === address.id;
              return (
                <button
                  key={address.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => update({ addressId: address.id, address: "" })}
                  className="flex items-center gap-3 rounded-lg py-3.25 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
                >
                  <IconTile icon={Wallet} tone="neutral" size="md" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-label-md font-semibold text-text-strong">{address.label}</span>
                    <span className="text-paragraph-xs text-text-sub">{shortAddress(address.address)}</span>
                  </span>
                  <span
                    aria-hidden
                    className={cn(
                      "grid size-5 shrink-0 place-items-center rounded-full border-(length:--border-control)",
                      selected ? "border-primary-base bg-primary-base" : "border-stroke-strong bg-bg-default",
                    )}
                  >
                    {selected ? <span className="size-2 rounded-full bg-bg-default" /> : null}
                  </span>
                </button>
              );
            })}
          </div>
        </>
      ) : null}

      <TextField
        ref={input}
        label="New address"
        labelAction={
          <button
            type="button"
            onClick={paste}
            className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
          >
            Paste
          </button>
        }
        autoComplete="off"
        spellCheck={false}
        placeholder={`Paste or scan a ${network.short} address`}
        value={typed}
        onChange={(event) => update({ address: event.target.value })}
        error={problem}
        trailing={<Scan aria-hidden className="mr-1.5 size-5 text-text-soft" />}
      />

      {valid ? (
        <>
          <Switch
            checked={draft.save}
            onCheckedChange={(save) => update({ save })}
            label="Save this address"
            description="You’ll confirm with your PIN and an email code."
          />
          {draft.save ? (
            <TextField
              label="Label"
              leadingIcon={Tag}
              placeholder="My Binance"
              hint="Needed to save it. Turn Save off to send without one."
              value={label}
              onChange={(event) => update({ label: event.target.value })}
            />
          ) : null}
        </>
      ) : null}
    </FlowScreen>
  );
}
