"use client";

import { ChatCircleDots, Coins, HandCoins, Receipt, UserPlus, UsersThree } from "@phosphor-icons/react";
import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { BUSINESS_DASHBOARD_EXPORT_QUERY, BUSINESS_DASHBOARD_QUERY } from "./document";
import { ROUTES } from "@/constants/routes";
import type { DashboardData, PayoutCurrency, PayoutSeries } from "@/content/dashboard";
import { downloadText } from "@/lib/csv";
import { changeDelta, formatCrypto, formatFiat, formatUsd, unitsToNumber } from "@/lib/money";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";
import type { ApiDashboard, ApiMetric, DashboardFilter, DashboardPeriod } from "@/types/dashboard-api";

const VS: Record<DashboardPeriod, string | null> = {
  TODAY: "vs yesterday",
  DAYS_7: "vs previous 7 days",
  DAYS_30: "vs previous 30 days",
  ALL: null,
  CUSTOM: "vs previous period",
};

const COIN_NAME: Record<Coin, string> = { USDT: "Tether", USDC: "USD Coin", BTC: "Bitcoin", ETH: "Ethereum" };
const COINS = Object.keys(COIN_NAME);

const payout = (metrics: readonly ApiMetric[], currency: PayoutCurrency) =>
  metrics.find((m) => m.metric === "PAYOUT" && m.asset === currency);

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const weekdayDate = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short" });
const hour = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });

export function bucketLabel(bucket: string) {
  const date = new Date(bucket);
  if (Number.isNaN(date.getTime())) return { short: bucket, long: bucket };
  if (bucket.length > 10) return { short: hour.format(date), long: `${weekdayDate.format(date)}, ${hour.format(date)}` };
  return { short: weekday.format(date), long: weekdayDate.format(date) };
}

function payoutSeries(data: ApiDashboard, currency: PayoutCurrency): PayoutSeries {
  const amount = (metrics: readonly ApiMetric[]) => {
    const m = payout(metrics, currency);
    return m ? unitsToNumber(m.currentUnits, m.decimals) : 0;
  };
  return {
    days: data.series.map((p) => bucketLabel(p.bucket)),
    thisWeek: data.series.map((p) => amount(p.metrics)),
    lastWeek: data.series.map((_, i) => amount(data.previousSeries[i]?.metrics ?? [])),
  };
}

function toDashboard(data: ApiDashboard, period: DashboardPeriod): DashboardData {
  const vs = VS[period];
  const delta = (basisPoints: string | null | undefined) => (vs ? changeDelta(basisPoints, vs) : undefined);
  const paid = (currency: PayoutCurrency) => payout(data.metrics, currency);
  const ngn = paid("NGN");
  const zar = paid("ZAR");

  return {
    kpis: [
      { id: "sold", label: "Crypto sold", value: formatUsd(data.sales.usdMinorUnits), icon: Coins, tone: "primary", delta: delta(data.sales.valueChangeBasisPoints) },
      { id: "sales", label: "Number of sales", value: data.sales.count, icon: Receipt, tone: "warning", delta: delta(data.sales.countChangeBasisPoints) },
      { id: "ngn", label: "NGN Payouts made", value: formatFiat(ngn?.currentUnits ?? "0", "NGN"), icon: HandCoins, tone: "secondary", wide: true, delta: delta(ngn?.changeBasisPoints) },
      { id: "zar", label: "ZAR Payouts made", value: formatFiat(zar?.currentUnits ?? "0", "ZAR"), icon: HandCoins, tone: "secondary", wide: true, delta: delta(zar?.changeBasisPoints) },
    ],
    activity: [
      { id: "active", label: "Active customers", value: data.counts.activeCustomers, icon: UsersThree, tone: "primary" },
      { id: "pending", label: "Pending approvals", value: data.counts.pendingCustomers, icon: UserPlus, tone: "warning", href: ROUTES.pendingCustomers },
      { id: "chats", label: "Open chats", value: data.counts.openChats, icon: ChatCircleDots, tone: "secondary", href: ROUTES.chats, wide: true },
    ],
    payouts: { NGN: payoutSeries(data, "NGN"), ZAR: payoutSeries(data, "ZAR") },
    sales: data.salesByCoin
      .filter((s) => COINS.includes(s.asset))
      .map((s) => ({
        coin: s.asset as Coin,
        name: COIN_NAME[s.asset as Coin],
        usd: s.usdMinorUnits ? unitsToNumber(s.usdMinorUnits, 2) : 0,
        amount: formatCrypto(s.units, s.decimals, s.asset),
      })),
    transactions: [],
    pending: { total: Number(data.counts.pendingCustomers), latest: [] },
    newCustomers: data.series.map((p) => ({ day: bucketLabel(p.bucket).short, count: Number(p.customerSignups) })),
    chats: { total: Number(data.counts.openChats), latest: [] },
  };
}

export const isFreshDashboard = (data: ApiDashboard) => data.counts.totalCustomers === "0" && data.sales.count === "0";

export const useDashboardData = (filter: DashboardFilter) =>
  useQuery<ApiDashboard, APIError>({
    queryKey: ["dashboard", filter],
    queryFn: async () => (await fetcher<{ businessDashboard: ApiDashboard }>(BUSINESS_DASHBOARD_QUERY, { filter })).businessDashboard,
    placeholderData: keepPreviousData,
  });

export const useBusinessDashboard = (filter: DashboardFilter) => {
  return useQuery<ApiDashboard, APIError, { data: DashboardData; fresh: boolean }>({
    queryKey: ["dashboard", filter],
    queryFn: async () => {
      const data = await fetcher<{ businessDashboard: ApiDashboard }>(BUSINESS_DASHBOARD_QUERY, { filter });
      return data.businessDashboard;
    },
    select: (data) => ({ data: toDashboard(data, filter.period), fresh: isFreshDashboard(data) }),
    placeholderData: keepPreviousData,
  });
};

export const useExportDashboard = () =>
  useMutation<void, APIError, DashboardFilter>({
    mutationFn: async (filter) => {
      const { businessDashboardExport: file } = await fetcher<{ businessDashboardExport: { fileName: string; csv: string } }>(
        BUSINESS_DASHBOARD_EXPORT_QUERY,
        { filter },
      );
      downloadText(file.fileName, file.csv);
    },
  });
