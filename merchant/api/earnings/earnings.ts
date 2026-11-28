"use client";

import { useMemo } from "react";
import { bucketLabel, useDashboardData } from "@/api/dashboard/dashboard";
import { useTransactions } from "@/api/transactions/transactions";
import type { ChartBar, ChartBucket, EarningSale, PeriodChoice } from "@/content/earnings";
import { isoDay } from "@/lib/dates";
import { unitsToNumber } from "@/lib/money";
import type { ApiMetric, DashboardFilter } from "@/types/dashboard-api";
import type { Fiat } from "@/types/dashboard";

const PERIOD: Record<Exclude<PeriodChoice["period"], "custom">, DashboardFilter["period"]> = {
  all: "ALL",
  today: "TODAY",
  "7d": "DAYS_7",
  "30d": "DAYS_30",
};

export const earningsFilter = (choice: PeriodChoice): DashboardFilter =>
  choice.period === "custom"
    ? { period: "CUSTOM", from: isoDay(choice.range.start), to: isoDay(choice.range.end) }
    : { period: PERIOD[choice.period] };

const earned = (metrics: readonly ApiMetric[], currency: Fiat) => {
  const m = metrics.find((x) => x.metric === "EARNINGS" && x.asset === currency);
  return m ? unitsToNumber(m.currentUnits, m.decimals) : 0;
};

const BUCKETS: readonly ChartBucket[] = ["day", "week", "month"];

export function useEarningsPeriod(choice: PeriodChoice) {
  const filter = earningsFilter(choice);
  const dashboard = useDashboardData(filter).data;
  const transactions = useTransactions(filter.from ? { from: filter.from, to: filter.to } : {}).data;

  return useMemo(() => {
    const totals = dashboard
      ? {
          usd: dashboard.earnings.usdMinorUnits ? unitsToNumber(dashboard.earnings.usdMinorUnits, 2) : 0,
          naira: earned(dashboard.metrics, "NGN"),
          rand: earned(dashboard.metrics, "ZAR"),
        }
      : { usd: 0, naira: 0, rand: 0 };

    const bucket = (BUCKETS.find((b) => b === dashboard?.bucket.toLowerCase()) ?? "day") as ChartBucket;
    const series = (currency: Fiat): { bucket: ChartBucket; bars: ChartBar[] } => ({
      bucket,
      bars: (dashboard?.series ?? []).map((point) => {
        const { short, long } = bucketLabel(point.bucket);
        return { label: short, long, value: earned(point.metrics, currency) };
      }),
    });

    const sales: EarningSale[] = (transactions ?? []).flatMap((tx) =>
      tx.type === "Sale" && tx.status === "Completed" && tx.sale && tx.currency
        ? [
            {
              id: tx.id,
              on: tx.on,
              date: tx.at,
              customerId: tx.customerId,
              customer: tx.customer,
              coin: tx.coin,
              crypto: tx.crypto,
              amount: tx.sale.amount,
              currency: tx.currency,
              base: tx.sale.base,
              rate: tx.sale.rate,
              margin: Math.round(tx.sale.amount * (tx.sale.base - tx.sale.rate) * 100) / 100,
            },
          ]
        : [],
    );
    const coins = new Set(sales.map((sale) => sale.coin)).size;

    return { totals, series, sales, coins, loaded: Boolean(dashboard) };
  }, [dashboard, transactions]);
}

export function useEarned30(currency: Fiat) {
  const dashboard = useDashboardData({ period: "DAYS_30" }).data;
  return dashboard ? earned(dashboard.metrics, currency) : 0;
}
