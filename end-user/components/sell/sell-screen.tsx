"use client";

import { ArrowsDownUp, Bank, CaretDown, Clock } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { type PendingSave, useRequestDestinationSave } from "@/api/destinations/destinations";
import { SaveCodeScreen } from "@/components/destinations/save-code-screen";
import { PinSheet } from "@/components/sell/pin-sheet";
import { PayoutAccountSheet, type PayoutSheetMode } from "@/components/sell/payout-account-sheet";
import { useSell } from "@/components/sell/sell-store";
import { SectionHeader } from "@/components/wallet/activity-list";
import { defaultAccount, useWallet } from "@/components/wallet/wallet-store";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Flag } from "@/components/ui/flag";
import { IconTile } from "@/components/ui/icon-tile";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { marketFor } from "@/api/wallet/wallet";
import { accountLabel, COINS, FIAT_NAMES, FIATS, type Holding, NETWORKS, type PayoutAccount } from "@/content/wallet";
import { cn } from "@/lib/cn";
import { formatCoin, formatFiat } from "@/lib/money";
import { ScreenLoader } from "@/components/ui/screen-loader";

export const holdingTitle = (holding: Holding) =>
  COINS[holding.coin].networks.length > 1 ? `${holding.coin} · ${NETWORKS[holding.network].full}` : COINS[holding.coin].name;

const decimals = (holding: Holding) => (holding.coin === "BTC" || holding.coin === "ETH" ? 4 : 2);

const FIAT_OPTIONS = FIATS.map((currency) => ({
  value: currency,
  label: `Get ${currency}`,
  leading: <Flag code={currency === "NGN" ? "NG" : "ZA"} className="size-5" />,
}));

function Row({ lead, title, sub, end }: { lead: React.ReactNode; title: string; sub: string; end?: React.ReactNode }) {
  return (
    <span className="flex w-full items-center gap-3 py-3 text-left">
      {lead}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-label-sm font-medium text-text-strong">{title}</span>
        <span className="truncate text-caption-md text-text-soft">{sub}</span>
      </span>
      {end}
    </span>
  );
}

export function SellScreen() {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const wallet = useWallet();
  const { draft, update } = useSell();
  const [sheet, setSheet] = useState<"coins" | PayoutSheetMode | null>(null);
  const [toSave, setToSave] = useState<PayoutAccount>();
  const [pending, setPending] = useState<PendingSave>();
  const requestSave = useRequestDestinationSave();
  const amountInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (wallet.onHold) router.replace(ROUTES.home);
  }, [wallet.onHold, router]);

  const held = wallet.holdings.filter((holding) => holding.amount > 0);
  const holding = held.find((item) => item.id === draft.holding) ?? held[0];
  const currency = draft.currency;
  const amountText = draft.amount;

  if (pending) {
    return (
      <SaveCodeScreen
        pending={pending}
        back={ROUTES.sell}
        onBack={() => setPending(undefined)}
        title="Check your email"
        description={(email) => `Enter the 6-digit code we sent to ${email} to save this as your ${currency} account.`}
        action="Save account"
        onSaved={() => {
          update({ oneOff: undefined });
          setPending(undefined);
        }}
      />
    );
  }
  if (!holding) return wallet.loading ? <ScreenLoader /> : null;

  const amount = Number(amountText.replace(/,/g, "")) || 0;
  const market = marketFor(wallet.markets, holding, currency);
  const rate = market ? Number(market.customerRate) : 0;
  const minimum = market ? Number(market.minimumCryptoAmount) : 0;
  const tooMuch = amount > holding.amount;
  const tooLittle = amount > 0 && amount < minimum;
  const saved = defaultAccount(wallet.payoutAccounts, currency);
  const account = draft.oneOff?.currency === currency ? draft.oneOff : saved;

  const canContinue = Boolean(market && amount && !tooMuch && !tooLittle);
  const next = () => (account ? startNavigation(() => router.push(ROUTES.sellReview)) : setSheet("add"));

  return (
    <Form className="flex flex-col" onSubmit={() => canContinue && next()} busy={navigating}>
      <div className="flex flex-col gap-5 px-5 pt-6 pb-6">
        <h1 className="text-heading-sm font-semibold text-text-strong">Sell</h1>
        <SegmentedControl
          size="lg"
          label="Payout currency"
          options={FIAT_OPTIONS}
          value={currency}
          onValueChange={(next) => update({ currency: next })}
        />

        <div className="flex flex-col gap-2">
          <section aria-label="You sell" className="flex flex-col gap-4 rounded-3xl bg-bg-surface p-5">
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => setSheet("coins")}
              className="rounded-3xl bg-bg-default px-3 py-1 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <Row
                lead={
                  <span className="grid size-10 shrink-0 place-items-center">
                    <CoinIcon coin={holding.coin} size="md" />
                  </span>
                }
                title={holdingTitle(holding)}
                sub={`Available ${formatCoin(holding.coin, holding.amount)}`}
                end={<CaretDown aria-hidden className="size-5 shrink-0 text-text-soft" />}
              />
            </button>
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <label htmlFor="sell-amount" className="text-caption-md text-text-soft">
                  Enter an amount
                </label>
                <Button size="xs" hierarchy="muted" className="px-2" onClick={() => update({ amount: holding.amount.toFixed(decimals(holding)) })}>
                  Max
                </Button>
              </div>
              <div className="flex min-w-0 items-baseline gap-2">
                <input
                  ref={amountInput}
                  id="sell-amount"
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder="0.00"
                  value={amountText}
                  onChange={(event) => update({ amount: event.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1") })}
                  aria-invalid={tooMuch || tooLittle || undefined}
                  aria-describedby="sell-amount-error"
                  className="field-sizing-content min-w-16 max-w-full bg-transparent text-heading-lg font-semibold text-text-strong outline-none placeholder:text-text-disabled"
                />
                <span className="text-label-lg font-medium text-text-soft">{holding.coin}</span>
              </div>
              <p id="sell-amount-error" role="alert" className={cn("text-caption-md text-error-base", !tooMuch && !tooLittle && "hidden")}>
                {tooMuch ? "Insufficient balance, try a lesser amount." : `Minimum sale is ${formatCoin(holding.coin, minimum)}`}
              </p>
            </div>
          </section>
          <button
            type="button"
            aria-label="Edit the amount"
            onClick={() => amountInput.current?.focus()}
            className="z-10 -my-6 grid size-10 place-items-center self-center rounded-full border border-stroke-soft bg-bg-default text-text-strong shadow-float outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <ArrowsDownUp aria-hidden className="size-6" />
          </button>
          <section aria-label="You get" className="flex flex-col gap-2 rounded-3xl bg-primary-mute p-5">
            <p className="text-paragraph-sm text-text-sub">You get</p>
            <p className="truncate text-heading-lg font-semibold text-primary-base">{formatFiat(currency, amount * rate)}</p>
          </section>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span className="flex items-center gap-1.5 rounded-full bg-bg-surface px-3 py-1.5 text-label-sm font-semibold text-text-strong">
            <Clock aria-hidden className="size-4" />
            {market ? `1 ${holding.coin} = ${formatFiat(currency, rate)}` : wallet.loading ? "Loading rate…" : `Not on sale for ${currency}`}
          </span>
          <span className="rounded-full bg-success-mute px-3 py-1.5 text-label-sm font-semibold text-success-dark">No fee</span>
        </div>

        <section className="flex flex-col gap-3">
          {account ? (
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-label-lg font-semibold text-text-strong">Pay to</h2>
              <button
                type="button"
                onClick={() => setSheet("change")}
                className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
              >
                Change
              </button>
            </div>
          ) : (
            <SectionHeader title="Pay to" />
          )}
          {account ? (
            <div className="rounded-3xl bg-bg-surface px-4 py-1">
              <Row
                lead={<IconTile icon={Bank} tone="neutral" size="md" />}
                title={account.name}
                sub={`${account.bank} · ••${account.number.slice(-4)}`}
                end={<Badge size="sm">{account === saved ? "Default" : "This sale only"}</Badge>}
              />
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSheet("add")}
              className="rounded-3xl bg-bg-surface px-4 py-1 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <Row lead={<IconTile icon={Bank} tone="neutral" size="md" />} title="Add a payout account" sub={`Where should we send your ${FIAT_NAMES[currency]}?`} />
            </button>
          )}
        </section>
      </div>

      <div className="px-5 pt-3">
        <Button
          size="xl"
          block
          className="disabled:bg-bg-subtle"
          type="submit"
          disabled={!canContinue}
          loading={navigating}
        >
          Continue
        </Button>
      </div>

      <BottomSheet open={sheet === "coins"} onOpenChange={(open) => setSheet(open ? "coins" : null)} title="Sell from" description="Only coins you hold are shown.">
        <div role="radiogroup" aria-label="Sell from" className="flex flex-col rounded-2xl bg-bg-surface px-4 py-1">
          {held.map((item) => {
            const selected = item.id === holding.id;
            return (
              <button
                key={item.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  update({ holding: item.id, amount: "" });
                  setSheet(null);
                }}
                className="group flex items-center gap-3 rounded-lg py-3.25 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <CoinIcon coin={item.coin} size="md" />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-label-md font-semibold text-text-strong">{holdingTitle(item)}</span>
                  <span className="text-paragraph-xs text-text-sub">Balance {formatCoin(item.coin, item.amount)}</span>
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
      </BottomSheet>

      <PayoutAccountSheet
        open={sheet === "change" || sheet === "add"}
        onOpenChange={(open) => !open && setSheet(null)}
        currency={currency}
        mode={sheet === "add" ? "add" : "change"}
        onDone={(next, asDefault) => {
          update({ oneOff: next });
          setSheet(null);
          if (asDefault) setToSave(next);
        }}
      />
      {toSave ? (
        <PinSheet
          open
          onOpenChange={(open) => !open && setToSave(undefined)}
          summary={`Confirm saving ${accountLabel(toSave)} as your ${toSave.currency} account.`}
          onPin={(pin) =>
            requestSave.mutateAsync({ target: { bank: toSave }, pin }).then((next) => {
              const replaces = wallet.payoutAccounts.flatMap((a) => (a.currency === toSave.currency && a.id ? [a.id] : []));
              setToSave(undefined);
              setPending({ ...next, replaces });
            })
          }
        />
      ) : null}
    </Form>
  );
}

