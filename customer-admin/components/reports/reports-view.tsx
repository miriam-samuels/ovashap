"use client";

import { useState } from "react";
import { PageHeader } from "@/components/layout/page";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleSelect } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleTabs, DataTable, FilterSelect, StackCell, TableCard } from "@/components/ui/console-table";
import { KpiRow } from "@/components/ui/kpi-card";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  CUSTOMERS_BY_COUNTRY,
  EXPORT_FORMATS,
  EXPORT_REPORTS,
  GROWTH,
  REPORT_KPIS,
  REPORT_PERIODS,
  REVENUE,
  TOP_CUSTOMERS,
  TOP_TEAM,
  TRANSACTIONS_BY_TYPE,
  VOLUME_BY_ROUTE,
  WEEKS,
} from "@/content/reports";
import { usePendingAction } from "@/hooks/use-pending-action";
import { cn } from "@/lib/cn";

type Tab = "overview" | "top" | "distribution";
type Period = (typeof REPORT_PERIODS)[number]["value"];

export function ReportsView({ tab }: { tab: Tab }) {
  const [period, setPeriod] = useState<Period>("12w");
  const [exporting, setExporting] = useState(false);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const periodLabel = REPORT_PERIODS.find((item) => item.value === period)!.label;

  return (
    <>
      <PageHeader
        title="Reports"
        actions={
          <>
            <FilterSelect value={period} options={REPORT_PERIODS} onChange={setPeriod} align="end" className="h-10" />
            <ConsoleButton onClick={() => setExporting(true)}>Export</ConsoleButton>
          </>
        }
      />
      <ConsoleTabs
        label="Reports"
        className="rounded-card border border-stroke-soft"
        value={tab}
        tabs={[
          { value: "overview", label: "Overview & export", href: ROUTES.reports() },
          { value: "top", label: "Top lists", href: ROUTES.reports("top") },
          { value: "distribution", label: "Distribution", href: ROUTES.reports("distribution") },
        ]}
      />
      {tab === "overview" ? (
        <>
          <KpiRow kpis={REPORT_KPIS} />
          <TrailCard />
        </>
      ) : null}
      {tab === "top" ? <TopLists /> : null}
      {tab === "distribution" ? (
        <div className="grid gap-6 @4xl:grid-cols-2">
          <ConsoleCard title="Currency distribution">
            <ShareBars rows={VOLUME_BY_ROUTE} />
          </ConsoleCard>
          <ConsoleCard title="Transaction distribution">
            <ShareBars rows={TRANSACTIONS_BY_TYPE} />
          </ConsoleCard>
          <ConsoleCard title="Customers by country">
            <ShareBars rows={CUSTOMERS_BY_COUNTRY} />
          </ConsoleCard>
        </div>
      ) : null}
      {exporting ? (
        <ExportDialog
          period={periodLabel}
          onCancel={() => setExporting(false)}
          onStarted={(report, format) => {
            setExporting(false);
            setToast({ title: "Export started", description: `${report}, ${periodLabel.toLowerCase()} (${format}). We’ll email you when it’s ready.` });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

function TrailCard() {
  const [series, setSeries] = useState<"revenue" | "growth">("revenue");
  const data = series === "revenue" ? REVENUE : GROWTH;
  return (
    <ConsoleCard
      title={
        <span className="flex flex-wrap items-center gap-4">
          {(["revenue", "growth"] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={series === value}
              onClick={() => setSeries(value)}
              className={cn(
                "rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-secondary-base",
                series === value ? "text-text-strong" : "font-normal text-text-sub hover:text-text-strong",
              )}
            >
              {value === "revenue" ? "Revenue trail" : "Customer growth"}
            </button>
          ))}
        </span>
      }
      aside={<span className="text-caption-xs text-status-success-text">{data.change}</span>}
    >
      <LineChart current={data.current} previous={data.previous} unit={series === "revenue" ? (v) => `₦${v.toFixed(1)}m` : (v) => String(Math.round(v))} />
      <div className="flex gap-4">
        <span className="flex items-center gap-1.5 text-caption-xs text-text-sub">
          <span aria-hidden className="h-0.5 w-4 rounded-full bg-primary-base" />
          This period
        </span>
        <span className="flex items-center gap-1.5 text-caption-xs text-text-sub">
          <span aria-hidden className="h-0.5 w-4 rounded-full bg-primary-faint" />
          Previous period
        </span>
      </div>
    </ConsoleCard>
  );
}

function LineChart({ current, previous, unit }: { current: readonly number[]; previous: readonly number[]; unit: (value: number) => string }) {
  const [hover, setHover] = useState<number | null>(null);
  const top = Math.max(...current, ...previous) * 1.1;
  const x = (i: number) => 40 + (i * 584) / (current.length - 1);
  const y = (v: number) => 196 - (v / top) * 172;
  const points = (values: readonly number[]) => values.map((v, i) => `${x(i)},${y(v)}`).join(" ");
  return (
    <div className="relative">
      <svg viewBox="0 0 640 220" className="w-full" role="img" aria-label="Trend for the period" onMouseLeave={() => setHover(null)}>
        {[0, 0.25, 0.5, 0.75, 1].map((step) => (
          <g key={step}>
            <line x1={40} x2={624} y1={196 - step * 172} y2={196 - step * 172} className="stroke-stroke-soft" />
            <text x={34} y={200 - step * 172} textAnchor="end" className="fill-text-sub text-overline-xs">
              {unit(top * step)}
            </text>
          </g>
        ))}
        <polyline points={points(previous)} fill="none" strokeWidth={2} strokeDasharray="4 4" className="stroke-primary-faint" />
        <polyline points={points(current)} fill="none" strokeWidth={2.5} className="stroke-primary-base" />
        {current.map((value, i) => (
          <g key={WEEKS[i]} onMouseEnter={() => setHover(i)}>
            <rect x={x(i) - 20} y={0} width={40} height={220} fill="transparent" />
            {hover === i ? <circle cx={x(i)} cy={y(value)} r={4} className="fill-primary-base" /> : null}
            {i % 2 === 0 ? (
              <text x={x(i)} y={214} textAnchor="middle" className="fill-text-sub text-overline-xs">
                {WEEKS[i]}
              </text>
            ) : null}
          </g>
        ))}
      </svg>
      {hover !== null ? (
        <span
          className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-full bg-text-strong px-2 py-0.5 text-caption-xs whitespace-nowrap text-bg-default"
          style={{ left: `${(x(hover) / 640) * 100}%` }}
        >
          {WEEKS[hover]} | {unit(current[hover])}
        </span>
      ) : null}
    </div>
  );
}

function ShareBars({ rows }: { rows: readonly (readonly [string, number])[] }) {
  const total = rows.reduce((sum, [, value]) => sum + value, 0);
  return (
    <ul className="flex flex-col gap-3">
      {rows.map(([label, value]) => (
        <li key={label} className="flex flex-col gap-1">
          <span className="flex justify-between text-paragraph-xs">
            <span className="text-text-strong">{label}</span>
            <span className="text-text-sub">{Math.round((value / total) * 100)}%</span>
          </span>
          <span className="h-2 rounded-full bg-bg-layer">
            <span className="block h-2 rounded-full bg-primary-base" style={{ width: `${(value / total) * 100}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

function TopLists() {
  const [list, setList] = useState<"team" | "customers">("team");
  return (
    <TableCard>
      <ConsoleTabs
        label="Top lists"
        tabs={[
          { value: "team", label: "Top team members" },
          { value: "customers", label: "Top customers" },
        ]}
        value={list}
        onChange={setList}
      />
      {list === "team" ? (
        <DataTable
          rows={TOP_TEAM}
          rowKey={(row) => row[0]}
          template="minmax(--spacing(48),1.6fr)_minmax(--spacing(28),1fr)_minmax(--spacing(28),1fr)"
          minWidth="min-w-150"
          columns={[
            { header: "Name", cell: (row) => <StackCell title={row[0]} caption={row[1]} /> },
            { header: "Items handled", cell: (row) => row[2].toLocaleString("en-US") },
            { header: "Average time", cell: (row) => row[4] },
          ]}
        />
      ) : (
        <DataTable
          rows={TOP_CUSTOMERS}
          rowKey={(row) => `${row[0]}-${row[1]}`}
          template="minmax(--spacing(52),1.6fr)_minmax(--spacing(24),0.8fr)_minmax(--spacing(36),1.2fr)"
          minWidth="min-w-150"
          columns={[
            { header: "Customer", cell: (row) => <StackCell title={row[0]} caption={`${row[1]} · ${row[2]}`} /> },
            { header: "Transactions", cell: (row) => row[3] },
            { header: "Volume", cell: (row) => row[4] },
          ]}
        />
      )}
    </TableCard>
  );
}

function ExportDialog({ period, onCancel, onStarted }: { period: string; onCancel: () => void; onStarted: (report: string, format: string) => void }) {
  const [report, setReport] = useState<string>(EXPORT_REPORTS[0]);
  const [format, setFormat] = useState<string>(EXPORT_FORMATS[0]);
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(open) => !open && onCancel()}
      title="Export report"
      description="We build the file now. Large exports are emailed to you when ready."
      confirm="Export"
      busy={pending}
      onConfirm={() => run(() => onStarted(report, format))}
    >
      <ConsoleSelect label="What to export" value={report} options={EXPORT_REPORTS.map((value) => ({ value, label: value }))} onChange={setReport} />
      <ConsoleSelect label="Format" value={format} options={EXPORT_FORMATS.map((value) => ({ value, label: value }))} onChange={setFormat} />
      <p className="text-caption-xs text-text-sub">Period: {period}</p>
    </ConsoleModal>
  );
}
