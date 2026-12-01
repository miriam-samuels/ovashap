"use client";

import { useId, useState } from "react";
import { cn } from "@/lib/cn";
import { EXTERNAL } from "@/constants/routes";
import { calculator } from "@/content/landing";
import { COINS, PAYOUTS, defaultAmount, payoutDetails, presets, sampleRates, type Coin, type Payout } from "@/content/rates";
import { cleanAmountInput, formatCoin, formatPayout, formatPreset, parseAmount } from "@/lib/format";
import { CoinIcon } from "@/components/ui/coin-icon";
import { buttonClass } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";

const payoutDots: Record<Payout, string> = { NGN: "bg-naira", ZAR: "bg-rand" };

export function RateCalculator({ className }: { className?: string }) {
  const amountId = useId();
  const [coin, setCoin] = useState<Coin>("USDT");
  const [payout, setPayout] = useState<Payout>("NGN");
  const [amount, setAmount] = useState(formatCoin("USDT", defaultAmount.USDT));

  const value = parseAmount(amount);
  const rate = sampleRates[coin][payout];

  const pickCoin = (next: Coin) => {
    setCoin(next);
    setAmount(formatCoin(next, defaultAmount[next]));
  };

  return (
    <div className={cn("flex flex-col gap-5 rounded-4xl border border-stroke-soft bg-bg-default p-5 shadow-panel md:p-6", className)}>
      <fieldset className="flex flex-col gap-5">
        <legend className="pb-5 text-label-xs font-semibold text-text-sub">{calculator.sell}</legend>
        <div role="radiogroup" aria-label={calculator.sell} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COINS.map((option) => {
            const selected = option === coin;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => pickCoin(option)}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-tile border-(length:--border-control) px-3 py-2.5 text-label-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                  selected ? "border-primary-base bg-primary-soft text-primary-deep" : "border-transparent bg-bg-layer text-text-muted hover:bg-bg-subtle",
                )}
              >
                <CoinIcon coin={option} className="size-5.5" />
                {option}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2.5 rounded-bubble bg-bg-layer px-4.5 py-4">
          <div className="flex items-center gap-3">
            <label htmlFor={amountId} className="sr-only">
              {calculator.amountLabel}
            </label>
            <input
              id={amountId}
              inputMode="decimal"
              autoComplete="off"
              value={amount}
              onChange={(event) => setAmount(cleanAmountInput(event.target.value))}
              onBlur={() => setAmount(value ? formatCoin(coin, value) : "")}
              onFocus={() => setAmount(amount.replace(/,/g, ""))}
              placeholder="0.00"
              className="w-full min-w-0 flex-1 bg-transparent text-heading-xs font-bold text-text-strong outline-none placeholder:text-text-faint md:text-heading-md"
            />
            <span className="flex shrink-0 items-center gap-1.5 rounded-full bg-bg-default py-1.5 pr-3 pl-1.5 text-label-sm font-semibold text-text-strong">
              <CoinIcon coin={coin} className="size-6" />
              {coin}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {presets[coin].map((preset) => {
              const selected = preset === value;
              return (
                <button
                  key={preset}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setAmount(formatCoin(coin, preset))}
                  className={cn(
                    "rounded-full px-3 py-1.25 text-caption-md font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                    selected ? "bg-button-solid text-white" : "bg-bg-default text-text-sub hover:text-text-strong",
                  )}
                >
                  {formatPreset(preset)}
                </button>
              );
            })}
          </div>
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-5">
        <legend className="pb-5 text-label-xs font-semibold text-text-sub">{calculator.payoutLabel}</legend>
        <div role="radiogroup" aria-label={calculator.payoutLabel} className="flex gap-1 rounded-xl bg-bg-subtle p-1">
          {PAYOUTS.map((option) => {
            const selected = option === payout;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setPayout(option)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-2 rounded-lg p-3 text-label-sm font-semibold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                  selected ? "bg-bg-default text-text-strong shadow-thumb" : "text-text-soft hover:text-text-strong",
                )}
              >
                <span aria-hidden className={cn("size-4 rounded-full", payoutDots[option])} />
                {payoutDetails[option].name} · {option}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="flex flex-col gap-3.5 rounded-2xl bg-brand-gradient px-5.5 py-5 text-white">
        <div className="flex items-center justify-between">
          <span className="text-label-xs font-medium text-white/80">{calculator.youGet}</span>
          <span className="flex items-center gap-1.5 rounded-full bg-white/16 px-2.5 py-1 text-caption-sm font-semibold">
            <span aria-hidden className="size-1.75 rounded-full bg-secondary-glow" />
            {calculator.live}
          </span>
        </div>
        <output htmlFor={amountId} className="truncate text-heading-xs font-bold md:text-heading-lg">
          {formatPayout(payout, value * rate)}
        </output>
        <div className="h-px bg-white/18" />
        <dl className="flex flex-col gap-3.5 text-label-sm">
          {[
            { label: calculator.rate, value: `1 ${coin} = ${formatPayout(payout, rate)}` },
            { label: calculator.fee, value: calculator.noFee },
            { label: calculator.paidTo, value: payoutDetails[payout].destination },
          ].map((row) => (
            <div key={row.label} className="flex items-start justify-between gap-4">
              <dt className="text-white/75">{row.label}</dt>
              <dd className="text-right font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <SmartLink href={EXTERNAL.appDownload} className={cn(buttonClass("solid", "lg"), "w-full")}>
        {calculator.cta(coin)}
      </SmartLink>
      <p className="text-caption-md text-text-soft">{calculator.footnote}</p>
    </div>
  );
}
