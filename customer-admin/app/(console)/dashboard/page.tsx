import type { Metadata } from "next";
import {
  ExchangeRatesCard,
  ProviderBalancesCard,
  RailHealthCard,
  RecentTransactionsCard,
  TopAdminsCard,
  TransactionTrailCard,
} from "@/components/dashboard/dashboard-cards";
import { Page, PageHeader } from "@/components/layout/page";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { KpiRow } from "@/components/ui/kpi-card";
import {
  DASHBOARD_ALERTS,
  DASHBOARD_KPIS,
  DASHBOARD_UPDATED,
  PROVIDER_BALANCES,
  PROVIDER_BALANCES_ALERTS,
  RAIL_HEALTH,
  RAIL_HEALTH_ALERTS,
} from "@/content/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage({ searchParams }: PageProps<"/dashboard">) {
  const { state } = await searchParams;
  const alerts = state === "alerts";

  return (
    <Page>
      <PageHeader title="Dashboard" meta={DASHBOARD_UPDATED} />
      {alerts ? (
        <div className="flex flex-col gap-3">
          {DASHBOARD_ALERTS.map((alert) => (
            <ConsoleAlert key={alert.title} tone={alert.tone} title={alert.title} action={alert.action}>
              {alert.body}
            </ConsoleAlert>
          ))}
        </div>
      ) : null}
      <KpiRow kpis={DASHBOARD_KPIS} />
      <div className="grid gap-6 @5xl:grid-cols-[minmax(0,1fr)_--spacing(94)]">
        <div className="flex min-w-0 flex-col gap-6">
          <ExchangeRatesCard />
          <TransactionTrailCard />
          <RecentTransactionsCard />
        </div>
        <div className="grid min-w-0 content-start gap-6 @2xl:grid-cols-2 @5xl:grid-cols-1">
          <RailHealthCard rails={alerts ? RAIL_HEALTH_ALERTS : RAIL_HEALTH} />
          <ProviderBalancesCard balances={alerts ? PROVIDER_BALANCES_ALERTS : PROVIDER_BALANCES} />
          <TopAdminsCard />
        </div>
      </div>
    </Page>
  );
}
