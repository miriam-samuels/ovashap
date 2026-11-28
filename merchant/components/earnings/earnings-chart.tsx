"use client";

import { useState } from "react";
import { Card, CardHeading } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { type ChartBar, type ChartBucket, earningMoney } from "@/content/earnings";
import { cn } from "@/lib/cn";
import { CURRENCY_SYMBOL } from "@/lib/format";
import type { Fiat } from "@/types/dashboard";

const CURRENCIES = [
  { value: "NGN", label: "NGN" },
  { value: "ZAR", label: "ZAR" },
] as const;

function compact(currency: Fiat, value: number) {
  const symbol = CURRENCY_SYMBOL[currency];
  if (value >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (value >= 10_000) return `${symbol}${Math.round(value / 1_000)}K`;
  if (value >= 1_000) return `${symbol}${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return `${symbol}${Math.round(value)}`;
}

const STEPS: Partial<Record<string, number>> = { ArrowLeft: -1, ArrowRight: 1 };

function axisLabels(bars: readonly ChartBar[]) {
  if (bars.length <= 5) return bars.map((bar) => bar.label);
  const step = Math.floor((bars.length - 1) / 4);
  return [0, step, step * 2, step * 3, bars.length - 1].map((i) => bars[i].label);
}

export function EarningsChart({ series }: { series: (currency: Fiat) => { bucket: ChartBucket; bars: ChartBar[] } }) {
  const [currency, setCurrency] = useState<Fiat>("NGN");
  const { bucket, bars } = series(currency);
  const [active, setActive] = useState<number | null>(null);
  const top = Math.max(...bars.map((bar) => bar.value), 1) * (200 / 187);
  const shown = Math.min(active ?? bars.length - 1, bars.length - 1);
  const few = bars.length < 8;

  return (
    <Card radius="2xl" className="gap-6 p-5 @3xl:gap-10 @3xl:p-6">
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <CardHeading title="Earnings over time" description={`Margin earned per ${bucket}, in ${currency}`} />
        <SegmentedControl
          label="Currency"
          track="layer"
          options={CURRENCIES}
          value={currency}
          onValueChange={setCurrency}
          className="w-full @xl:w-auto"
        />
      </div>

      <div className="flex gap-3">
        <div aria-hidden className="flex h-52 w-10 shrink-0 flex-col items-end justify-between text-caption-sm font-medium text-text-soft">
          {[1, 2 / 3, 1 / 3].map((share) => (
            <span key={share}>{compact(currency, top * share)}</span>
          ))}
          <span>0</span>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div
            role="group"
            aria-label={`Margin earned per ${bucket}, in ${currency}`}
            onPointerLeave={() => setActive(null)}
            className={cn("relative flex h-50 items-end gap-0.5 @xl:gap-1.5", few && "justify-center")}
          >
            {bars[shown] ? (
              <Tooltip bar={bars[shown]} currency={currency} left={((shown + 0.5) / bars.length) * 100} visible={active !== null} />
            ) : null}
            {bars.map((bar, index) => (
              <button
                key={bar.long}
                type="button"
                aria-label={`${bar.long}: ${earningMoney(currency, bar.value)}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                onKeyDown={(event) => {
                  const step = STEPS[event.key];
                  if (!step) return;
                  const next = Math.min(Math.max(index + step, 0), bars.length - 1);
                  (event.currentTarget.parentElement?.children[next + 1] as HTMLElement | undefined)?.focus();
                }}
                style={{ height: `${(bar.value / top) * 100}%` }}
                className={cn(
                  "min-w-0 flex-1 rounded-t-xs outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                  few && "max-w-16",
                  index === shown ? "bg-primary-base" : "bg-primary-faint",
                )}
              />
            ))}
          </div>
          <div aria-hidden className="flex justify-between gap-2 text-caption-sm font-medium whitespace-nowrap text-text-soft">
            {axisLabels(bars).map((label, index) => (
              <span key={`${label}-${index}`}>{label}</span>
            ))}
          </div>
        </div>
      </div>
    </Card>
  );
}

function Tooltip({ bar, currency, left, visible }: { bar: ChartBar; currency: Fiat; left: number; visible: boolean }) {
  return (
    <div
      aria-hidden
      style={{ left: `${Math.min(90, Math.max(10, left))}%` }}
      className={cn(
        "pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg bg-bg-weak px-3 py-2 whitespace-nowrap text-text-inverse shadow-lg transition-opacity",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <p className="text-caption-md opacity-72">{bar.long}</p>
      <p className="text-label-sm font-semibold">{earningMoney(currency, bar.value)}</p>
    </div>
  );
}
