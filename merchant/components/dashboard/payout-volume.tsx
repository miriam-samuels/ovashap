"use client";

import { useId, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeading } from "@/components/ui/card";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { PayoutCurrency, PayoutSeries } from "@/content/dashboard";
import { cn } from "@/lib/cn";
import { CURRENCY_SYMBOL } from "@/lib/format";

const CURRENCIES = [
  { value: "ZAR", label: "ZAR" },
  { value: "NGN", label: "NGN" },
] as const;

const money = (currency: PayoutCurrency, value: number) =>
  `${CURRENCY_SYMBOL[currency]}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const sum = (values: readonly number[]) => values.reduce((total, v) => total + v, 0);

export function PayoutVolumeCard({ series }: { series: Record<PayoutCurrency, PayoutSeries> }) {
  const [currency, setCurrency] = useState<PayoutCurrency>("NGN");
  const data = series[currency];
  const total = sum(data.thisWeek);
  const previous = sum(data.lastWeek);
  const change = previous ? ((total - previous) / previous) * 100 : 0;
  const changeText = `${change > 0 ? "+" : change < 0 ? "−" : ""}${Math.abs(change).toFixed(1)}%`.replace(".0%", "%");

  return (
    <Card radius="2xl" className="gap-5 p-6">
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
        <CardHeading title="Payout volume" description="Naira & Rands paid out to your customers, by day" size="sm" />
        <SegmentedControl
          label="Currency"
          track="layer"
          options={CURRENCIES}
          value={currency}
          onValueChange={setCurrency}
          className="self-start @xl:self-auto"
        />
      </div>

      <div className="flex items-center gap-2.5">
        <p className="text-heading-lg font-semibold whitespace-nowrap text-text-strong">{money(currency, total)}</p>
        <Badge tone={change < 0 ? "error" : "success"} size="md" className="text-label-xs">
          {changeText}
        </Badge>
      </div>

      <div className="flex gap-4">
        <Legend dot="bg-primary-base">This week</Legend>
        <Legend dot="bg-secondary-base">Last week</Legend>
      </div>

      <LineChart currency={currency} data={data} />
    </Card>
  );
}

function Legend({ dot, children }: { dot: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 text-caption-md font-medium text-text-sub">
      <span aria-hidden className={cn("size-2 rounded-full", dot)} />
      {children}
    </span>
  );
}

const W = 600;
const H = 200;

function curve(points: readonly [number, number][]) {
  return points.reduce((path, [x, y], i) => {
    if (i === 0) return `M${x},${y}`;
    const [x0, y0] = points[i - 2] ?? points[i - 1];
    const [x1, y1] = points[i - 1];
    const [x3, y3] = points[i + 1] ?? [x, y];
    const c1 = [x1 + (x - x0) / 6, y1 + (y - y0) / 6];
    const c2 = [x - (x3 - x1) / 6, y - (y3 - y1) / 6];
    return `${path} C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${x},${y}`;
  }, "");
}

function LineChart({ currency, data }: { currency: PayoutCurrency; data: PayoutSeries }) {
  const gradient = useId();
  const count = data.thisWeek.length;
  const scale = Math.max(...data.thisWeek, ...data.lastWeek) * 1.15 || 1;
  const toPoints = (values: readonly number[]) =>
    values.map((v, i) => [(i / Math.max(count - 1, 1)) * W, H - (v / scale) * H] as [number, number]);
  const current = toPoints(data.thisWeek);
  const last = toPoints(data.lastWeek);
  const empty = !data.thisWeek.some(Boolean);

  const [chosen, setActive] = useState(count - 2);
  const active = Math.min(Math.max(chosen, 0), count - 1);
  const [x, y] = current[active] ?? [0, H];
  const left = (x / W) * 100;
  const top = (y / H) * 100;

  const pointAt = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1);
    setActive(Math.round(ratio * (count - 1)));
  };

  return (
    <div className="flex flex-col gap-5">
      <div
        role="img"
        tabIndex={0}
        aria-label={`${data.days[active].long}: ${money(currency, data.thisWeek[active])} paid out. Use the arrow keys to move between days.`}
        onPointerMove={empty ? undefined : pointAt}
        onPointerDown={empty ? undefined : pointAt}
        onKeyDown={(event) => {
          if (event.key === "ArrowLeft") setActive((i) => Math.max(i - 1, 0));
          if (event.key === "ArrowRight") setActive((i) => Math.min(i + 1, count - 1));
        }}
        className="relative h-50 touch-pan-y rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        {["top-0", "top-1/4", "top-1/2", "top-3/4", "bottom-0"].map((place) => (
          <span key={place} aria-hidden className={cn("absolute inset-x-0 h-px bg-bg-layer", place)} />
        ))}
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden className="absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" style={{ stopColor: "var(--color-primary-base)", stopOpacity: 0.18 }} />
              <stop offset="100%" style={{ stopColor: "var(--color-primary-base)", stopOpacity: 0 }} />
            </linearGradient>
          </defs>
          {empty ? null : <path d={`${curve(current)} L${W},${H} L0,${H} Z`} fill={`url(#${gradient})`} />}
          <path
            d={curve(last)}
            fill="none"
            strokeWidth={2}
            strokeDasharray="6 6"
            vectorEffect="non-scaling-stroke"
            className={cn("stroke-secondary-base", empty && "hidden")}
          />
          <path d={curve(current)} fill="none" strokeWidth={2} vectorEffect="non-scaling-stroke" className="stroke-primary-base" />
        </svg>

        {empty ? null : (
          <>
            <span aria-hidden className="absolute bottom-0 w-px -translate-x-1/2 bg-primary-base" style={{ left: `${left}%`, top: `${top}%` }} />
            <span
              aria-hidden
              className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-primary-base bg-bg-default"
              style={{ left: `${left}%`, top: `${top}%` }}
            />
            <div
              aria-hidden
              className={cn(
                "pointer-events-none absolute flex -translate-y-full flex-col gap-0.5 rounded-lg bg-bg-weak px-3 py-2 whitespace-nowrap",
                left < 15 ? "translate-x-0" : left > 85 ? "-translate-x-full" : "-translate-x-1/2",
              )}
              style={{ left: `${left}%`, top: `calc(${top}% - var(--spacing) * 3.5)` }}
            >
              <span className="text-caption-sm text-text-soft">{data.days[active].long}</span>
              <span className="text-label-sm font-semibold text-text-inverse">{money(currency, data.thisWeek[active])}</span>
            </div>
          </>
        )}
      </div>

      <div aria-hidden className="flex justify-between text-caption-md text-text-soft">
        {data.days.map((day) => (
          <span key={day.short}>{day.short}</span>
        ))}
      </div>
    </div>
  );
}
