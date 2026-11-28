"use client";

import { ArrowsDownUp, CaretDown } from "@phosphor-icons/react";
import { useState } from "react";
import {
  type PlatformCryptoQuote,
  quoteCoin,
  quoteRateText,
  useAdjustProvider,
  useConfirmPlatformCrypto,
  usePreparePlatformCrypto,
} from "@/api/treasury/treasury";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { SelectField, TextArea, TextField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TwoFactorDialog } from "@/components/ui/two-factor-dialog";
import { ADJUST_TYPES, type AdjustType, BALANCE_COPY, type CryptoWallet, formatProvider, NETWORK_LABEL } from "@/content/balances";
import { clockTime } from "@/lib/dates";
import { unitsToDecimal } from "@/lib/money";
import { cn } from "@/lib/cn";
import { parseAmount } from "@/lib/format";
import type { Coin, Fiat } from "@/types/dashboard";

export type BalanceDone = { title: string; description: string };

function Summary({ rows }: { rows: readonly { label: string; value: string; strong?: boolean }[] }) {
  return (
    <dl className="flex flex-col gap-2.5">
      {rows.map((row) => (
        <div key={row.label} className="flex items-baseline justify-between gap-3">
          <dt className="text-paragraph-sm text-text-sub">{row.label}</dt>
          <dd className={cn("text-right text-text-strong", row.strong ? "text-label-md font-semibold" : "text-label-sm font-medium")}>
            {row.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function AdjustProviderDialog({
  currency,
  balance,
  initialType,
  onClose,
  onDone,
}: {
  currency: Fiat;
  balance: number;
  initialType: AdjustType;
  onClose: () => void;
  onDone: (balance: number, done: BalanceDone) => void;
}) {
  const [type, setType] = useState<AdjustType>(initialType);
  const [amountText, setAmountText] = useState("");
  const [reason, setReason] = useState("");
  const [reference, setReference] = useState("");
  const [confirming, setConfirming] = useState(false);
  const adjust = useAdjustProvider();

  const amount = parseAmount(amountText);
  const adding = type === "Add funds";
  const after = adding ? balance + amount : balance - amount;
  const over = after < 0;
  const money = formatProvider(currency, amount);
  const copy = BALANCE_COPY.adjust;

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        gap="sm"
        title={`Adjust ${currency} provider balance`}
        description={copy.description}
        onSubmit={() => amount && !over && reason.trim() && setConfirming(true)}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button size="lg" type="submit" disabled={!amount || over || !reason.trim()}>
              {amount ? `${adding ? "Add" : "Reduce by"} ${money}` : type}
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-2">
          <span className="text-label-sm font-medium text-text-sub">Type</span>
          <SegmentedControl
            size="lg"
            label="Type"
            value={type}
            onValueChange={setType}
            options={ADJUST_TYPES.map((value) => ({ value, label: value }))}
          />
        </div>
        <TextField
          size="lg"
          label={`Amount (${currency})`}
          inputMode="decimal"
          placeholder="0.00"
          value={amountText}
          onChange={(event) => setAmountText(event.target.value)}
          error={over ? `You can’t reduce by more than ${formatProvider(currency, balance)}.` : undefined}
          hint={amount ? `Balance after: ${formatProvider(currency, after)}` : undefined}
        />
        <TextArea
          size="lg"
          label="Reason"
          required
          hint={copy.reasonHint}
          placeholder={copy.reasonPlaceholder[type]}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
        <TextField
          size="lg"
          label="Bank reference"
          optional
          placeholder={copy.referencePlaceholder[currency]}
          value={reference}
          onChange={(event) => setReference(event.target.value)}
        />
      </Modal>
      <TwoFactorDialog
        open={confirming}
        onOpenChange={setConfirming}
        action={adding ? `add ${money} to the ${currency} provider balance.` : `reduce the ${currency} provider balance by ${money}.`}
        confirmLabel="Confirm adjustment"
        onConfirm={(code) =>
          adjust.mutateAsync({ currency, type, amount: amountText, reason: reason.trim(), reference: reference.trim(), code }).then(() =>
            onDone(after, {
              title: "Balance adjusted",
              description: `${currency} provider balance is now ${formatProvider(currency, after)}`,
            }),
          )
        }
      />
    </>
  );
}

function CoinPill({ coin, children }: { coin: Coin; children?: React.ReactNode }) {
  return (
    <span className="relative flex shrink-0 items-center gap-2 rounded-full bg-bg-default py-1.5 pr-3.5 pl-1.5 text-label-sm font-semibold text-text-strong">
      <CoinIcon coin={coin} />
      {coin}
      {children}
    </span>
  );
}

function AmountBox({ label, children, footer }: { label: string; children: React.ReactNode; footer: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl bg-bg-layer p-4">
      <span className="text-caption-md text-text-soft">{label}</span>
      <div className="flex items-center gap-3">{children}</div>
      {footer}
    </div>
  );
}

const maxText = (wallet: CryptoWallet) => unitsToDecimal(wallet.units, wallet.decimals).replace(/,/g, "");

function finished(status: string, lastError: string | null, verb: { done: string; sent: string }, detail: string): BalanceDone {
  if (status === "SUCCEEDED") return { title: verb.done, description: detail };
  if (status === "FAILED") return { title: "It didn’t go through", description: lastError ?? "The full amount is back in the wallet." };
  return { title: verb.sent, description: `${detail}. The amount is reserved until it settles.` };
}

export function SwapDialog({
  wallet,
  wallets,
  onClose,
  onDone,
}: {
  wallet: CryptoWallet;
  wallets: readonly CryptoWallet[];
  onClose: () => void;
  onDone: (done: BalanceDone) => void;
}) {
  const targets = wallets.filter((w) => w.coin !== wallet.coin);
  const [toId, setToId] = useState(targets.find((w) => w.coin === (wallet.coin === "BTC" ? "USDT" : "BTC"))?.id ?? targets[0]?.id);
  const [amountText, setAmountText] = useState("");
  const [quote, setQuote] = useState<PlatformCryptoQuote | null>(null);
  const [confirming, setConfirming] = useState(false);
  const prepare = usePreparePlatformCrypto();
  const confirm = useConfirmPlatformCrypto();

  const target = targets.find((w) => w.id === toId);
  const amount = parseAmount(amountText);
  const over = amount > wallet.amount;
  const changed = (apply: () => void) => {
    setQuote(null);
    prepare.reset();
    apply();
  };
  const price = () =>
    target &&
    prepare.mutate({ kind: "SWAP", wallet, amount: amountText, toAsset: target.coin, toNetwork: target.apiNetwork }, { onSuccess: setQuote });

  const gets = quote?.toUnits && quote.toAsset ? quoteCoin(quote.toAsset, quote.toUnits, quote.toDecimals ?? 0) : null;
  const into = target ? `${target.coin} · ${target.network}` : "";

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        size="xs"
        title={`Swap ${wallet.coin} · ${wallet.network}`}
        description={BALANCE_COPY.swap}
        busy={prepare.isPending}
        onSubmit={() => (quote ? setConfirming(true) : amount && !over && target && price())}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            {quote ? (
              <Button size="lg" type="submit">
                Confirm swap
              </Button>
            ) : (
              <Button size="lg" type="submit" disabled={!amount || over || !target} loading={prepare.isPending}>
                Continue
              </Button>
            )}
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <AmountBox
            label="You swap"
            footer={
              <div className="flex items-center gap-3">
                <span className={cn("min-w-0 flex-1 text-caption-md", over ? "text-error-base" : "text-text-soft")}>
                  Balance {quoteCoin(wallet.coin, wallet.units, wallet.decimals)}
                </span>
                <button
                  type="button"
                  onClick={() => changed(() => setAmountText(maxText(wallet)))}
                  className="h-6 shrink-0 rounded-full bg-primary-mute px-2 text-label-xs font-semibold text-primary-base outline-none hover:bg-primary-faint focus-visible:ring-2 focus-visible:ring-primary-base"
                >
                  Use max
                </button>
              </div>
            }
          >
            <input
              aria-label={`Amount of ${wallet.coin} to swap`}
              inputMode="decimal"
              placeholder="0.00"
              value={amountText}
              onChange={(event) => changed(() => setAmountText(event.target.value))}
              className="min-w-0 flex-1 bg-transparent text-heading-sm font-semibold text-text-strong outline-none placeholder:text-text-soft"
            />
            <CoinPill coin={wallet.coin} />
          </AmountBox>

          <span className="relative z-1 -my-6.5 grid self-center rounded-full border border-stroke-soft bg-bg-default p-2">
            <ArrowsDownUp aria-hidden className="size-4.5 text-primary-base" />
          </span>

          <AmountBox label="You get" footer={<span className="text-caption-md text-text-soft">Into the {into} wallet</span>}>
            <span className="min-w-0 flex-1 truncate text-heading-sm font-semibold text-text-strong">
              {gets ? unitsToDecimal(quote!.toUnits!, quote!.toDecimals ?? 0) : "—"}
            </span>
            {target ? (
              <CoinPill coin={target.coin}>
                <CaretDown aria-hidden className="-mr-1 size-3.5 text-text-soft" />
                <select
                  aria-label="Wallet to swap into"
                  value={toId}
                  onChange={(event) => changed(() => setToId(event.target.value))}
                  className="absolute inset-0 cursor-pointer opacity-0"
                >
                  {targets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.coin} · {w.network}
                    </option>
                  ))}
                </select>
              </CoinPill>
            ) : null}
          </AmountBox>
        </div>

        <Summary
          rows={[
            { label: "Wallet trade rate", value: quote ? quoteRateText(quote) : "Shown when you continue" },
            { label: "Network fee", value: !quote ? "—" : quote.feeUnits === "0" ? "None" : quoteCoin(quote.asset, quote.feeUnits, quote.decimals) },
            { label: "You get", value: gets ?? "—", strong: true },
          ]}
        />
        {prepare.error ? <p className="text-paragraph-sm text-error-base">{prepare.error.message}</p> : null}
      </Modal>
      {quote && gets ? (
        <TwoFactorDialog
          open={confirming}
          onOpenChange={setConfirming}
          action={`swap ${quoteCoin(quote.asset, quote.grossUnits, quote.decimals)} (${wallet.network}) for ${gets}.`}
          confirmLabel="Confirm swap"
          onConfirm={(code) =>
            confirm
              .mutateAsync({ quoteId: quote.id, code })
              .then((op) => onDone(finished(op.status, op.lastError, { done: "Swap complete", sent: "Swap submitted" }, `${gets} into the ${into} wallet`)))
          }
        />
      ) : null}
    </>
  );
}

export function WithdrawDialog({
  wallet,
  onClose,
  onDone,
}: {
  wallet: CryptoWallet;
  onClose: () => void;
  onDone: (done: BalanceDone) => void;
}) {
  const [address, setAddress] = useState("");
  const [amountText, setAmountText] = useState("");
  const [quote, setQuote] = useState<PlatformCryptoQuote | null>(null);
  const [confirming, setConfirming] = useState(false);
  const prepare = usePreparePlatformCrypto();
  const confirm = useConfirmPlatformCrypto();

  const { coin, network } = wallet;
  const amount = parseAmount(amountText);
  const over = amount > wallet.amount;
  const ready = amount > 0 && !over && address.trim().length >= 8;
  const shortAddress = `${address.trim().slice(0, 6)}…${address.trim().slice(-4)}`;
  const changed = (apply: () => void) => {
    setQuote(null);
    prepare.reset();
    apply();
  };
  const price = () => prepare.mutate({ kind: "WITHDRAW", wallet, amount: amountText, destination: address.trim() }, { onSuccess: setQuote });
  const receive = quote ? quoteCoin(quote.asset, quote.netUnits, quote.decimals) : null;

  return (
    <>
      <Modal
        open={!confirming}
        onOpenChange={(open) => !open && onClose()}
        size="xs"
        title={`Withdraw ${coin} · ${network}`}
        description={BALANCE_COPY.withdraw}
        busy={prepare.isPending}
        onSubmit={() => (quote ? setConfirming(true) : ready && price())}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={onClose}>
              Cancel
            </Button>
            {quote ? (
              <Button size="lg" type="submit">
                Confirm withdrawal
              </Button>
            ) : (
              <Button size="lg" type="submit" disabled={!ready} loading={prepare.isPending}>
                Continue
              </Button>
            )}
          </>
        }
      >
        <SelectField label="Network" options={[{ value: network, label: NETWORK_LABEL[network] ?? network }]} value={network} onChange={() => {}} />
        <TextField
          label="Address"
          hint={`${network} address · double-check it before you continue. In this test environment use mock:${coin}:${wallet.apiNetwork}:recipient01`}
          placeholder={BALANCE_COPY.addressPlaceholder}
          autoComplete="off"
          spellCheck={false}
          value={address}
          onChange={(event) => changed(() => setAddress(event.target.value))}
        />
        <TextField
          label={`Amount (${coin})`}
          inputMode="decimal"
          placeholder="0.00"
          value={amountText}
          onChange={(event) => changed(() => setAmountText(event.target.value))}
          error={over ? `That’s more than the balance of ${quoteCoin(coin, wallet.units, wallet.decimals)}.` : undefined}
          hint={
            <>
              Balance {quoteCoin(coin, wallet.units, wallet.decimals)} ·{" "}
              <button
                type="button"
                onClick={() => changed(() => setAmountText(maxText(wallet)))}
                className="font-semibold text-primary-base outline-none focus-visible:underline"
              >
                Max
              </button>
            </>
          }
        />
        <Summary
          rows={[
            { label: "Network fee", value: quote ? quoteCoin(quote.asset, quote.feeUnits, quote.decimals) : "Shown when you continue" },
            ...(quote?.expiresAt ? [{ label: "Quote expires", value: clockTime(quote.expiresAt) }] : []),
            { label: "They receive", value: receive ?? "—", strong: true },
          ]}
        />
        {prepare.error ? <p className="text-paragraph-sm text-error-base">{prepare.error.message}</p> : null}
      </Modal>
      {quote && receive ? (
        <TwoFactorDialog
          open={confirming}
          onOpenChange={setConfirming}
          action={`send ${quoteCoin(quote.asset, quote.grossUnits, quote.decimals)} on ${network} to ${shortAddress}. They receive ${receive}.`}
          confirmLabel="Confirm withdrawal"
          onConfirm={(code) =>
            confirm
              .mutateAsync({ quoteId: quote.id, code })
              .then((op) => onDone(finished(op.status, op.lastError, { done: "Withdrawal sent", sent: "Withdrawal submitted" }, `${receive} on ${network}`)))
          }
        />
      ) : null}
    </>
  );
}
