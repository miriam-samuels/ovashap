import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import type { CoinSale } from "@/content/dashboard";
import { cn } from "@/lib/cn";
import type { Coin } from "@/types/dashboard";

const COIN_COLORS: Record<Coin, { stroke: string; dot: string }> = {
  USDT: { stroke: "stroke-primary-base", dot: "bg-primary-base" },
  BTC: { stroke: "stroke-secondary-base", dot: "bg-secondary-base" },
  ETH: { stroke: "stroke-warning-base", dot: "bg-warning-base" },
  USDC: { stroke: "stroke-info-base", dot: "bg-info-base" },
};

const usd = (value: number) => `$${value.toLocaleString("en-US")}`;
const usdShort = (value: number) =>
  value >= 1000 ? `$${(value / 1000).toFixed(1).replace(/\.0$/, "")}K` : usd(value);

export function SalesByCoinCard({ sales }: { sales: readonly CoinSale[] }) {
  const total = sales.reduce((sum, sale) => sum + sale.usd, 0);
  const share = (sale: CoinSale) => (total ? Math.round((sale.usd / total) * 100) : 0);

  return (
    <Card radius="2xl" className="gap-5 p-6">
      <CardHeading title="Sales by coin" description="Share of crypto sold" size="sm" />
      <div className="flex justify-center">
        <Donut sales={sales} total={total} />
      </div>
      <ul className="flex flex-col gap-3.5">
        {sales.map((sale) => (
          <li key={sale.coin} className="flex items-center gap-2.5">
            <span aria-hidden className={cn("size-2 shrink-0 rounded-full", COIN_COLORS[sale.coin].dot)} />
            <CoinIcon coin={sale.coin} />
            <div className="flex min-w-0 flex-1 items-center gap-2.5">
              <span className="truncate text-label-sm font-medium text-text-strong">{sale.name}</span>
              <span className="text-caption-md text-text-sub">{share(sale)}%</span>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-sm font-semibold text-text-strong">{usd(sale.usd)}</span>
              <span className="text-label-2xs text-text-sub">{sale.amount}</span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const SIZE = 176;
const STROKE = 23;
const RADIUS = (SIZE - STROKE) / 2;
const GAP = 0.6;

function Donut({ sales, total }: { sales: readonly CoinSale[]; total: number }) {
  const segments = sales.map((sale, i) => {
    const before = sales.slice(0, i).reduce((sum, prev) => sum + prev.usd, 0);
    const length = total ? (sale.usd / total) * 100 : 0;
    return { coin: sale.coin, start: total ? (before / total) * 100 : 0, visible: Math.max(length - GAP, 0) };
  });

  return (
    <div className="relative size-44">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden className="size-full -rotate-90">
        {total ? (
          segments.map((segment) => (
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
          ))
        ) : (
          <circle cx={SIZE / 2} cy={SIZE / 2} r={RADIUS} fill="none" strokeWidth={STROKE} className="stroke-bg-subtle" />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-heading-xs font-semibold text-text-strong">{usdShort(total)}</span>
        <span className="text-caption-sm text-text-soft">total sold</span>
      </div>
    </div>
  );
}
