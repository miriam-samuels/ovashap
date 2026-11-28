import { StatCard } from "@/components/ui/stat-card";
import { cn } from "@/lib/cn";
import type { DashboardKpi } from "@/content/dashboard";

const columns = {
  money: "@5xl:grid-cols-4",
  activity: "@3xl:grid-cols-3",
} as const;

export function KpiRow({ label, kpis, row }: { label: string; kpis: readonly DashboardKpi[]; row: keyof typeof columns }) {
  return (
    <section aria-label={label} className={cn("grid grid-cols-2 gap-3 @3xl:gap-4", columns[row])}>
      {kpis.map((kpi) => (
        <StatCard
          key={kpi.id}
          layout="responsive"
          label={kpi.label}
          value={kpi.value}
          icon={kpi.icon}
          tone={kpi.tone}
          delta={kpi.delta}
          href={kpi.href}
          className={cn(kpi.wide && "col-span-2 @3xl:col-span-1")}
        />
      ))}
    </section>
  );
}
