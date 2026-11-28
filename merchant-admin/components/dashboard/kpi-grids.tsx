import { StatCard } from "@/components/ui/stat-card";
import { cn } from "@/lib/cn";
import type { Kpi } from "@/types/dashboard";

export function FinanceKpis({ kpis }: { kpis: readonly Kpi[] }) {
  return (
    <section aria-label="Finance" className="grid grid-cols-2 gap-4 @4xl:grid-cols-3">
      {kpis.map((kpi) => (
        <StatCard
          key={kpi.id}
          label={kpi.label}
          value={kpi.value}
          icon={kpi.icon}
          tone={kpi.tone}
          caption={kpi.caption}
          className={cn(kpi.wide && "col-span-2 @xl:col-span-1")}
        />
      ))}
    </section>
  );
}

export function NetworkStats({ stats }: { stats: readonly Kpi[] }) {
  return (
    <section
      aria-label="Merchants and customers"
      className="grid grid-cols-2 gap-4 @2xl:grid-cols-3 @4xl:grid-cols-5"
    >
      {stats.map((stat) => (
        <StatCard
          key={stat.id}
          label={stat.label}
          value={stat.value}
          icon={stat.icon}
          tone={stat.tone}
        />
      ))}
    </section>
  );
}

const STAT_COLUMNS = {
  5: "grid-cols-1 @xl:grid-cols-2 @2xl:grid-cols-3 @4xl:grid-cols-5",
  4: "grid-cols-1 @xl:grid-cols-2 @4xl:grid-cols-4",
} as const;

export function StatGrid({
  stats,
  columns,
}: {
  stats: readonly Kpi[];
  columns: keyof typeof STAT_COLUMNS;
}) {
  return (
    <div className={cn("grid gap-4", STAT_COLUMNS[columns])}>
      {stats.map((stat) => (
        <StatCard key={stat.id} label={stat.label} value={stat.value} icon={stat.icon} tone={stat.tone} />
      ))}
    </div>
  );
}
