"use client";

import { useState } from "react";
import {
  type DashboardPeriod,
  inflowSources,
  merchantOverviewKpis,
  merchantOverviewStats,
  merchantVolume,
  merchantWithdrawalDays,
  useAdminDashboard,
} from "@/api/dashboard/dashboard";
import { useMerchants } from "@/api/merchants/merchants";
import { useLedger } from "@/api/transactions/transactions";
import { InflowByCoinCard } from "@/components/dashboard/inflow-by-coin";
import { FinanceKpis, NetworkStats } from "@/components/dashboard/kpi-grids";
import { BarChartCard } from "@/components/dashboard/payout-volume";
import { RecentTransactionsCard } from "@/components/dashboard/recent-transactions";
import { VolumeByMerchantCard } from "@/components/dashboard/volume-by-merchant";
import { OverviewFilters, toDashboardFilter } from "@/components/merchants/overview-filters";
import { Card } from "@/components/ui/card";
import { OVERVIEW_FILTERS, WITHDRAWAL_BARS, WITHDRAWAL_SERIES } from "@/content/merchants";
import { defaultFilterValues, type FilterDef } from "@/types/filters";
import { PageSkeleton } from "@/components/ui/skeleton";

export function useOverviewFilters(): FilterDef[] {
  const merchants = useMerchants().data?.merchants ?? [];
  return OVERVIEW_FILTERS.map((filter) =>
    filter.key === "merchant"
      ? { ...filter, options: [filter.options[0], ...merchants.map((m) => ({ value: m.id, label: m.name }))] }
      : filter,
  );
}

export function MerchantsOverview() {
  const filters = useOverviewFilters();
  const [period, setPeriod] = useState<DashboardPeriod>("DAYS_7");
  const [values, setValues] = useState(() => defaultFilterValues(OVERVIEW_FILTERS));
  const filter = toDashboardFilter(period, values);
  const { data, error } = useAdminDashboard(filter);
  const rejected = useMerchants().data?.counts.Rejected ?? 0;
  const moves = (useLedger(filter.merchantId ? { merchantId: filter.merchantId } : {}).data ?? []).filter((tx) => tx.source === "Merchant");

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
          <FinanceKpis kpis={merchantOverviewKpis(data)} />
          <NetworkStats stats={merchantOverviewStats(data, rejected)} />
          <section aria-label="Charts" className="grid gap-4 @4xl:grid-cols-[minmax(0,1fr)_--spacing(91)]">
            <BarChartCard
              title="Merchant withdrawals"
              description="Paid out per day to merchants, by currency (in USD)"
              series={WITHDRAWAL_SERIES}
              bars={WITHDRAWAL_BARS}
              days={merchantWithdrawalDays(data)}
              legend="beside"
            />
            <InflowByCoinCard
              title="Sold to Ovashap by coin"
              description="Share of merchants’ own crypto sold to you"
              sources={inflowSources(data).filter((source) => source.id === "merchants")}
            />
          </section>
          <VolumeByMerchantCard title="Top merchants" description="Top 10 by their customers’ sales volume (USD)" merchants={merchantVolume(data)} />
        </>
      ) : (
        <PageSkeleton title={false} />
      )}
      <RecentTransactionsCard
        title="Recent merchant wallet activity"
        description="Sells to Ovashap, swaps, deposits and withdrawals by merchants"
        transactions={moves.slice(0, 10)}
      />
    </>
  );
}
