"use client";

import { useState } from "react";
import { useCustomers } from "@/api/customers/customers";
import {
  customerOverviewKpis,
  customerOverviewStats,
  customerPayoutDays,
  type DashboardPeriod,
  inflowSources,
  signupDays,
  useAdminDashboard,
} from "@/api/dashboard/dashboard";
import { useLedger } from "@/api/transactions/transactions";
import { InflowByCoinCard } from "@/components/dashboard/inflow-by-coin";
import { FinanceKpis, NetworkStats } from "@/components/dashboard/kpi-grids";
import { BarChartCard } from "@/components/dashboard/payout-volume";
import { RecentTransactionsCard } from "@/components/dashboard/recent-transactions";
import { useOverviewFilters } from "@/components/merchants/merchants-overview";
import { OverviewFilters, toDashboardFilter } from "@/components/merchants/overview-filters";
import { Card } from "@/components/ui/card";
import { PAYOUT_BARS, PAYOUT_SERIES, SIGNUP_BARS, SIGNUP_SERIES } from "@/content/customers";
import { OVERVIEW_FILTERS } from "@/content/merchants";
import { defaultFilterValues } from "@/types/filters";
import { PageSkeleton } from "@/components/ui/skeleton";

export function CustomersOverview() {
  const filters = useOverviewFilters();
  const [period, setPeriod] = useState<DashboardPeriod>("DAYS_7");
  const [values, setValues] = useState(() => defaultFilterValues(OVERVIEW_FILTERS));
  const filter = toDashboardFilter(period, values);
  const { data, error } = useAdminDashboard(filter);
  const suspended = useCustomers().data?.counts.Suspended ?? 0;
  const activity = (useLedger(filter.merchantId ? { merchantId: filter.merchantId } : {}).data ?? []).filter((tx) => tx.source === "Customer");

  return (
    <>
      <OverviewFilters filters={filters} period={period} onPeriodChange={setPeriod} values={values} onValuesChange={setValues} />
      {error ? (
        <Card className="items-start gap-1 p-6">
          <p className="text-paragraph-sm text-text-sub">{error.message}</p>
        </Card>
      ) : null}
      {data ? (
        <>
          <FinanceKpis kpis={customerOverviewKpis(data)} />
          <NetworkStats stats={customerOverviewStats(data, suspended)} />
          <section aria-label="Charts" className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)]">
            <BarChartCard
              title="Payout volume"
              description="Paid out per day, by currency (in USD)"
              series={PAYOUT_SERIES}
              bars={PAYOUT_BARS}
              days={customerPayoutDays(data)}
              legend="beside"
            />
            <InflowByCoinCard
              title="Inflow by coin"
              description="Share of crypto sold to you"
              sources={inflowSources(data).filter((source) => source.id === "customers")}
            />
          </section>
          <BarChartCard
            title="Customer sign-ups"
            description="New customers per day, across all storefronts"
            series={SIGNUP_SERIES}
            bars={SIGNUP_BARS}
            days={signupDays(data)}
            legend="none"
            size="sm"
          />
        </>
      ) : (
        <PageSkeleton title={false} />
      )}
      <RecentTransactionsCard
        title="Recent transactions"
        description="Latest customer sales, deposits and withdrawals"
        transactions={activity.slice(0, 10)}
      />
    </>
  );
}
