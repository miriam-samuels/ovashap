"use client";

import { CaretLeft, CaretRight } from "@phosphor-icons/react";
import { useState } from "react";
import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { cn } from "@/lib/cn";
import type { Coin, CoinShare, InflowSource } from "@/types/dashboard";

const COIN_COLORS: Record<Coin, { stroke: string; dot: string }> = {
  USDT: { stroke: "stroke-primary-base", dot: "bg-primary-base" },
  BTC: { stroke: "stroke-success-base", dot: "bg-success-base" },
  ETH: { stroke: "stroke-warning-base", dot: "bg-warning-base" },
  USDC: { stroke: "stroke-secondary-base", dot: "bg-secondary-base" },
};

export function InflowByCoinCard({
  title,
  description,
  sources,
}: {
  title: string;
  description: string;
  sources: readonly InflowSource[];
}) {
  const [index, setIndex] = useState(0);
  const source = sources[index];
  const step = (by: number) =>
    setIndex((current) => (current + by + sources.length) % sources.length);

  return (
    <Card className="gap-4 p-5 @3xl:p-6">
      <CardHeading title={title} description={description} />

      {sources.length > 1 ? (
        <div className="flex items-center justify-center gap-1.5 py-2">
          <StepButton label="Previous source" onClick={() => step(-1)}>
            <CaretLeft aria-hidden className="size-3" />
          </StepButton>
          <p aria-live="polite" className="grid text-center text-caption-md font-medium text-text-sub">
            {sources.map((item, i) => (
              <span key={item.label} className={cn("col-start-1 row-start-1", i !== index && "invisible")}>
                {item.label}
              </span>
            ))}
          </p>
          <StepButton label="Next source" onClick={() => step(1)}>
            <CaretRight aria-hidden className="size-3" />
          </StepButton>
        </div>
      ) : null}

      <div className="flex justify-center">
        <Donut items={source.items} total={source.total} />
      </div>

      <ul className="flex flex-col gap-3.5">
        {source.items.map((item) => (
          <li key={item.coin} className="flex items-center gap-2.5">
            <span
              aria-hidden
              className={cn("size-2 shrink-0 rounded-full", COIN_COLORS[item.coin].dot)}
            />
            <CoinIcon coin={item.coin} />
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="truncate text-label-sm font-medium text-text-strong">
                {item.name}
              </span>
              <span className="text-caption-md text-text-sub">{item.share}%</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-sm font-semibold text-text-strong">
                {item.value}
              </span>
              <span className="text-label-2xs text-text-sub">{item.amount}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="grid size-5 place-items-center rounded-full bg-bg-layer text-text-sub transition-colors outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
    >
      {children}
    </button>
  );
}

const SIZE = 160;
const STROKE = 25;
const RADIUS = (SIZE - STROKE) / 2;
const GAP = 0.5;

function Donut({ items, total }: { items: readonly CoinShare[]; total: string }) {
  const sum = items.reduce((acc, item) => acc + item.share, 0) || 1;
  const segments = items.map((item, i) => {
    const before = items.slice(0, i).reduce((acc, prev) => acc + prev.share, 0);
    const length = (item.share / sum) * 100;
    return {
      coin: item.coin,
      start: (before / sum) * 100,
      visible: Math.max(length - GAP, 0),
    };
  });

  return (
    <div className="relative size-40">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="size-full -rotate-90">
        {segments.map((segment) => (
          <circle
            key={segment.coin}
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            pathLength={100}
            strokeWidth={STROKE}
            strokeDasharray={`${segment.visible} ${100 - segment.visible}`}
            strokeDashoffset={-segment.start}
            className={COIN_COLORS[segment.coin].stroke}
          />
        ))}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-label-lg font-semibold text-text-strong">{total}</span>
        <span className="text-caption-md text-text-soft">bought</span>
      </div>
    </div>
  );
}
