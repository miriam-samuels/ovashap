"use client";

import { Bank, Envelope, Plus, X } from "@phosphor-icons/react";
import { useState } from "react";
import { type AlertSettings, useAlertSettings, useSetAlertSettings, useTreasuryBalances } from "@/api/treasury/treasury";
import { decimalToUnits, unitsToDecimal } from "@/lib/money";
import type { Coin } from "@/types/dashboard";
import { SectionCard } from "@/components/ui/section-card";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { CoinIcon } from "@/components/ui/coin-icon";
import { TextField } from "@/components/ui/form-controls";
import { Stack } from "@/components/ui/stack";
import { Toast } from "@/components/ui/toast";
import { PageSkeleton } from "@/components/ui/skeleton";

function Pair({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 @xl:grid-cols-2">{children}</div>;
}

const shown = (units: string | null | undefined, decimals = 2) => (units ? unitsToDecimal(units, decimals) : "");

export function AlertLevels() {
  const settings = useAlertSettings();
  const wallets = useTreasuryBalances().data?.wallets;
  if (settings.isPending || !wallets) return <PageSkeleton title={false} />;
  return <AlertForm key={settings.data?.version ?? 0} settings={settings.data ?? null} wallets={wallets} />;
}

const CRYPTO_DECIMALS: Record<Coin, number> = { USDT: 6, USDC: 6, BTC: 8, ETH: 18 };

function AlertForm({ settings, wallets }: { settings: AlertSettings | null; wallets: readonly { coin: Coin; network: string; id: string }[] }) {
  const save = useSetAlertSettings();
  const [recipients, setRecipients] = useState(settings?.recipients ?? []);
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [reason, setReason] = useState("");
  const [fiat, setFiat] = useState({
    lowNGN: shown(settings?.lowFiat.NGN),
    lowZAR: shown(settings?.lowFiat.ZAR),
    bigNGN: shown(settings?.largeWithdrawals.NGN),
    bigZAR: shown(settings?.largeWithdrawals.ZAR),
  });
  const levelOf = (id: string) => settings?.lowCrypto.find((c) => `${c.asset}-${c.network}`.toLowerCase() === id)?.thresholdUnits;
  const [crypto, setCrypto] = useState<Record<string, string>>(() =>
    Object.fromEntries(wallets.map((w) => [w.id, shown(levelOf(w.id), CRYPTO_DECIMALS[w.coin])])),
  );
  const minor = (text: string) => (text.trim() ? decimalToUnits(text, 2) : null);
  const submit = () => {
    if (!reason.trim()) return;
    save.mutate(
      {
        version: settings?.version,
        reason: reason.trim(),
        recipients,
        lowFiat: { NGN: minor(fiat.lowNGN), ZAR: minor(fiat.lowZAR) },
        largeWithdrawals: { NGN: minor(fiat.bigNGN), ZAR: minor(fiat.bigZAR) },
        lowCrypto: wallets.flatMap((w) => {
          const units = crypto[w.id]?.trim() ? decimalToUnits(crypto[w.id], CRYPTO_DECIMALS[w.coin]) : null;
          const network = w.id.slice(w.coin.length + 1);
          return units ? [{ asset: w.coin, network, thresholdUnits: units }] : [];
        }),
      },
      {
        onSuccess: () => {
          setReason("");
          setSaved(true);
        },
      },
    );
  };
  const field = (key: keyof typeof fiat) => ({ value: fiat[key], onChange: (event: React.ChangeEvent<HTMLInputElement>) => setFiat({ ...fiat, [key]: event.target.value }) });

  const add = () => {
    if (draft && /.+@.+\..+/.test(draft) && !recipients.includes(draft)) setRecipients([...recipients, draft]);
    setDraft(null);
  };

  return (
    <Form onSubmit={submit} busy={save.isPending} className="contents">
      <SectionCard icon={Bank} title="Provider balances" description="Alert when a payout provider balance falls below this level." gap="lg">
        <Pair>
          <TextField size="lg" label="NGN provider (₦)" inputMode="decimal" {...field("lowNGN")} />
          <TextField size="lg" label="ZAR provider (R)" inputMode="decimal" {...field("lowZAR")} />
        </Pair>
      </SectionCard>

      <SectionCard
        icon={Bank}
        title="Large merchant withdrawals"
        description="Alert when a single merchant withdrawal (sub-account or earnings) is above this amount."
        gap="lg"
      >
        <Pair>
          <TextField size="lg" label="NGN withdrawal above (₦)" inputMode="decimal" {...field("bigNGN")} />
          <TextField size="lg" label="ZAR withdrawal above (R)" inputMode="decimal" {...field("bigZAR")} />
        </Pair>
      </SectionCard>

      <SectionCard title="Main wallet" description="Alert levels per coin and network." gap="sm">
        {wallets.map((wallet) => (
          <div key={wallet.id} className="flex items-center gap-3 rounded-2xl bg-bg-surface px-3 py-2.5">
            <CoinIcon coin={wallet.coin} size="md" />
            <Stack title={wallet.coin} caption={wallet.network} />
            <input
              aria-label={`${wallet.coin} on ${wallet.network} alert level`}
              inputMode="decimal"
              value={crypto[wallet.id] ?? ""}
              onChange={(event) => setCrypto({ ...crypto, [wallet.id]: event.target.value })}
              className="ml-auto h-10 w-30 shrink-0 rounded-lg bg-bg-layer px-3.5 text-paragraph-sm text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-primary-base @xl:w-50"
            />
          </div>
        ))}
      </SectionCard>

      <SectionCard icon={Envelope} tone="secondary" title="Who gets alert emails" gap="sm">
        <div className="flex flex-wrap items-center gap-2">
          {recipients.map((email) => (
            <span
              key={email}
              className="flex h-8.5 max-w-full items-center gap-1.5 rounded-full bg-bg-surface pr-2.5 pl-3.5 text-label-sm font-semibold text-text-strong"
            >
              <span className="truncate">{email}</span>
              <button
                type="button"
                aria-label={`Remove ${email}`}
                onClick={() => setRecipients(recipients.filter((e) => e !== email))}
                className="grid shrink-0 place-items-center rounded-full text-text-soft outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <X aria-hidden className="size-3.5" />
              </button>
            </span>
          ))}
          {draft === null ? (
            <Button hierarchy="tertiary" size="sm" leadingIcon={Plus} onClick={() => setDraft("")}>
              Add email
            </Button>
          ) : (
            <input
                autoFocus
                type="email"
                aria-label="Email to add"
                placeholder="name@ovashap.com"
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onBlur={add}
                onKeyDown={(event) => {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  add();
                }}
                className="h-8.5 w-56 rounded-full bg-bg-layer px-3.5 text-label-sm text-text-strong outline-none placeholder:text-text-soft focus-visible:ring-2 focus-visible:ring-primary-base"
              />
          )}
        </div>
      </SectionCard>

      <SectionCard title="Reason for this change" description="Saved with the change in the activity log." gap="sm">
        <TextField
          size="lg"
          label="Reason"
          placeholder="e.g. Raising the NGN alert level ahead of month-end payouts"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </SectionCard>

      {save.error ? (
        <p role="alert" className="text-caption-md text-error-base">
          {save.error.message}
        </p>
      ) : null}
      <Button type="submit" className="self-end" loading={save.isPending} disabled={!reason.trim()}>
        Save alert levels
      </Button>
      <Toast open={saved} onOpenChange={setSaved} title="Alert levels saved" />
    </Form>
  );
}
