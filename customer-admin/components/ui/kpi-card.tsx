import Link from "next/link";
import { cn } from "@/lib/cn";

const dots = {
  total: "bg-secondary-base",
  success: "bg-dot-success",
  pending: "bg-dot-pending",
  cancelled: "bg-pink-base",
} as const;

export type KpiDot = keyof typeof dots;

export type Kpi = { label: string; value: string; dot: KpiDot; href?: string };

export function KpiCard({ kpi, className }: { kpi: Kpi; className?: string }) {
  const body = (
    <>
      <span className="flex min-w-0 items-center gap-2">
        <span aria-hidden className={cn("size-2 shrink-0 rounded-full", dots[kpi.dot])} />
        <span className="min-w-0 truncate text-caption-xs text-text-sub">{kpi.label}</span>
      </span>
      <span className="truncate text-heading-2xs font-semibold text-text-strong">{kpi.value}</span>
    </>
  );
  const box = cn(
    "flex min-w-0 flex-col gap-2 rounded-card border border-stroke-soft bg-bg-default px-5 py-4 shadow-kpi",
    kpi.href && "outline-none transition-colors hover:border-secondary-base focus-visible:ring-2 focus-visible:ring-secondary-base",
    className,
  );
  return kpi.href ? (
    <Link href={kpi.href} className={box}>
      {body}
    </Link>
  ) : (
    <div className={box}>{body}</div>
  );
}

export function KpiRow({ kpis }: { kpis: readonly Kpi[] }) {
  return (
    <div className="grid grid-cols-1 gap-4 @md:grid-cols-2 @4xl:grid-cols-4 @4xl:gap-6">
      {kpis.map((kpi) => (
        <KpiCard key={kpi.label} kpi={kpi} />
      ))}
    </div>
  );
}
