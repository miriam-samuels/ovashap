import Link from "next/link";
import { ConsoleCard } from "@/components/ui/console-card";
import { RailMark } from "@/components/ui/rail-mark";
import { Status } from "@/components/ui/status";
import { ROUTES } from "@/constants/routes";
import {
  DASHBOARD_RATES,
  RECENT_TRANSACTIONS,
  TOP_ADMINS,
  TRANSACTION_TRAIL,
  type ProviderBalance,
  type RailHealth,
} from "@/content/dashboard";
import { cn } from "@/lib/cn";

export function ExchangeRatesCard() {
  return (
    <ConsoleCard title="Exchange rates" action={{ label: "Manage rates", href: ROUTES.rates() }}>
      <div className="grid gap-5 @lg:grid-cols-3 @lg:gap-6">
        {DASHBOARD_RATES.map((rate) => (
          <div key={rate.caption} className="flex min-w-0 flex-col gap-1">
            <div className="flex items-center gap-2">
              <RailMark rail={rate.rail} size="sm" />
              <span className="text-paragraph-sm whitespace-nowrap text-text-strong">{rate.value}</span>
              <span className={cn("text-caption-xs whitespace-nowrap", rate.change.startsWith("+") ? "text-secondary-base" : "text-pink-base")}>
                {rate.change}
              </span>
            </div>
            <p className="text-caption-xs text-text-sub">{rate.caption}</p>
          </div>
        ))}
      </div>
    </ConsoleCard>
  );
}

const TRAIL_MAX = 4.4;

export function TransactionTrailCard() {
  return (
    <ConsoleCard
      title="Transaction trail"
      aside={
        <div className="flex items-center gap-4">
          <Legend className="bg-primary-base">Current year</Legend>
          <Legend className="bg-secondary-base">Last year</Legend>
        </div>
      }
    >
      <div className="-mx-1 overflow-x-auto px-1">
        <ol aria-label="Completed transactions per month" className="flex h-55 min-w-120 items-end justify-between gap-1 px-2">
          {TRANSACTION_TRAIL.map((month) => (
            <li key={month.month} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-1.5">
              <div className="flex h-full items-end gap-1">
                {month.current > 0 ? <Bar value={month.current} className="bg-primary-base" label={`${month.month} this year`} /> : null}
                <Bar value={month.last} className="bg-secondary-base" label={`${month.month} last year`} />
              </div>
              <span className="text-caption-xs text-text-sub">{month.month}</span>
              <span
                aria-hidden
                className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 rounded-full bg-text-strong px-2 py-0.5 text-caption-xs whitespace-nowrap text-bg-default opacity-0 transition-opacity group-hover:opacity-100"
              >
                {month.month} | {month.current || month.last}K
              </span>
            </li>
          ))}
        </ol>
      </div>
    </ConsoleCard>
  );
}

function Legend({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 text-caption-xs whitespace-nowrap text-text-sub">
      <span aria-hidden className={cn("size-2 rounded-full", className)} />
      {children}
    </span>
  );
}

function Bar({ value, className, label }: { value: number; className: string; label: string }) {
  return (
    <span
      role="img"
      aria-label={`${label}: ${value}K`}
      className={cn("w-2.5 rounded-t-xs", className)}
      style={{ height: `${(value / TRAIL_MAX) * 100}%` }}
    />
  );
}

const recentColumns =
  "grid-cols-[minmax(--spacing(28),1.36fr)_minmax(--spacing(18),0.9fr)_minmax(--spacing(22),1.05fr)_minmax(--spacing(24),1.13fr)_minmax(--spacing(14),0.67fr)_minmax(--spacing(22),1.05fr)]";

export function RecentTransactionsCard() {
  return (
    <ConsoleCard title="Recent transactions" action={{ label: "View all", href: ROUTES.transactions }}>
      <div className="-mx-5 overflow-x-auto px-5">
        <table className="w-full min-w-150 border-collapse">
          <thead>
            <tr className={cn("grid gap-4", recentColumns)}>
              {["Customer", "Type", "Status", "Amount", "Rail", "Date"].map((head) => (
                <th key={head} scope="col" className="truncate text-left text-caption-xs font-normal text-text-sub">
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {RECENT_TRANSACTIONS.map((row) => (
              <tr key={row.id} className={cn("group relative grid h-14.75 items-center gap-4 border-b border-stroke-row", recentColumns)}>
                <td className="flex min-w-0 flex-col">
                  <Link
                    href={ROUTES.transaction(row.id)}
                    className="truncate text-paragraph-sm text-text-strong outline-none after:absolute after:inset-0 group-hover:text-secondary-base focus-visible:underline"
                  >
                    {row.customer}
                  </Link>
                  <span className="truncate text-caption-xs text-text-sub">#{row.id}</span>
                </td>
                <td className="truncate text-paragraph-sm text-text-strong">{row.type}</td>
                <td className="min-w-0">
                  <Status tone={row.status.tone}>{row.status.label}</Status>
                </td>
                <td className="truncate text-paragraph-sm text-text-strong">{row.amount}</td>
                <td className="truncate text-paragraph-sm text-text-strong">{row.rail}</td>
                <td className="truncate text-paragraph-sm text-text-strong">{row.date}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </ConsoleCard>
  );
}

export function RailHealthCard({ rails }: { rails: readonly RailHealth[] }) {
  return (
    <ConsoleCard title="Rail health" action={{ label: "Autopay settings", href: ROUTES.autopay() }}>
      <ul className="flex flex-col">
        {rails.map((rail) => (
          <li key={rail.name} className="flex items-center gap-3 py-2">
            <RailMark rail={rail.rail} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-paragraph-sm text-text-strong">{rail.name}</span>
              <span className="text-caption-xs text-text-sub">{rail.detail}</span>
            </span>
            <Status tone={rail.status.tone}>{rail.status.label}</Status>
          </li>
        ))}
      </ul>
    </ConsoleCard>
  );
}

export function ProviderBalancesCard({ balances }: { balances: readonly ProviderBalance[] }) {
  return (
    <ConsoleCard title="Provider balances" action={{ label: "View all", href: ROUTES.balances() }}>
      <ul className="flex flex-col">
        {balances.map((balance) => (
          <li key={balance.provider} className="flex flex-col gap-0.5 border-b border-stroke-row py-2">
            <span className="text-caption-xs text-text-sub">{balance.provider}</span>
            <span className={cn("text-label-lg font-normal", balance.low ? "text-pink-base" : "text-text-strong")}>{balance.amount}</span>
            <span className="text-caption-xs text-text-sub">{balance.threshold}</span>
          </li>
        ))}
      </ul>
    </ConsoleCard>
  );
}

export function TopAdminsCard() {
  return (
    <ConsoleCard title="Top admins this week" action={{ label: "View all", href: ROUTES.reports("top") }}>
      <ol className="flex flex-col">
        {TOP_ADMINS.map((admin, index) => (
          <li key={admin.name} className="flex items-center gap-3 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bg-layer text-caption-xs text-text-strong">{index + 1}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-paragraph-sm text-text-strong">{admin.name}</span>
              <span className="text-caption-xs text-text-sub">{admin.role}</span>
            </span>
            <span className="text-paragraph-sm text-text-strong">{admin.processed}</span>
          </li>
        ))}
      </ol>
    </ConsoleCard>
  );
}
