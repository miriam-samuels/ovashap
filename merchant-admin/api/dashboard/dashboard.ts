"use client";

import { ArrowUpRight, ChartBar, Coins, HandCoins, Receipt, Storefront, UsersThree } from "@phosphor-icons/react/ssr";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { BUSINESS_DASHBOARD_QUERY, TREASURY_BALANCES_QUERY } from "./document";
import type { ChartDay } from "@/components/dashboard/payout-volume";
import { formatCrypto, formatFiat, formatUsd, unitsToNumber } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin, InflowSource, Kpi, MerchantVolume, ProviderBalance, WalletBalance } from "@/types/dashboard";

export type DashboardPeriod = "TODAY" | "DAYS_7" | "DAYS_30" | "ALL";

type ApiMetric = { metric: string; audience: string; asset: string; decimals: number; currentUnits: string; usdMinorUnits: string | null };
type ApiSales = { count: string; previousCount: string | null; usdMinorUnits: string | null; averageUsdMinorUnits: string | null };

export type ApiDashboard = {
  period: string;
  from: string;
  to: string;
  simulated: boolean;
  counts: Record<
    | "totalCustomers"
    | "activeCustomers"
    | "pendingCustomers"
    | "newCustomers"
    | "openChats"
    | "escalatedChats"
    | "activeMerchants"
    | "pendingMerchants"
    | "suspendedMerchants"
    | "exceptions"
    | "pendingKybReviews",
    string | null
  >;
  sales: ApiSales;
  payouts: ApiSales;
  cryptoWithdrawals: ApiSales;
  metrics: ApiMetric[];
  salesByCoin: { asset: string; decimals: number; units: string; count: string; usdMinorUnits: string | null; shareBasisPoints: string | null }[];
  series: { bucket: string; customerSignups: string; metrics: ApiMetric[] }[];
  topMerchants: { merchantId: string; name: string; count: string; usdMinorUnits: string }[];
};

type ApiTreasury = {
  asset: string;
  network: string;
  decimals: number;
  spendableUnits: string;
  reservedUnits: string;
  observationStatus: string | null;
  simulated: boolean;
};

const COIN_NAME: Record<Coin, string> = { USDT: "Tether", USDC: "USD Coin", BTC: "Bitcoin", ETH: "Ethereum" };
const isCoin = (asset: string): asset is Coin => asset in COIN_NAME;
const count = (value: string | null | undefined) => Number(value ?? 0).toLocaleString("en-US");

const fiatTotal = (metrics: readonly ApiMetric[], metric: string, currency: string, audience?: string) =>
  metrics
    .filter((m) => m.metric === metric && m.asset === currency && (!audience || m.audience === audience))
    .reduce((sum, m) => sum + BigInt(m.currentUnits), BigInt(0))
    .toString();

const usdOf = (metrics: readonly ApiMetric[], metric: string, currency: string, audience: string) =>
  metrics.filter((m) => m.metric === metric && m.asset === currency && m.audience === audience).reduce((sum, m) => sum + Number(m.usdMinorUnits ?? 0) / 100, 0);

const weekday = new Intl.DateTimeFormat("en-GB", { weekday: "short" });
const hour = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit" });
const bucketLabel = (bucket: string) => {
  const date = new Date(bucket);
  if (Number.isNaN(date.getTime())) return bucket;
  return bucket.length > 10 ? hour.format(date) : weekday.format(date);
};

const compactUsd = (minor: number) => `$${new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 2 }).format(minor / 100).toLowerCase()}`;

export function financeKpis(d: ApiDashboard): Kpi[] {
  return [
    { id: "crypto-bought", label: "Crypto bought", value: formatUsd(d.sales.usdMinorUnits), icon: Coins, tone: "primary", wide: true },
    { id: "ngn-paid-out", label: "NGN paid out", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "NGN"), "NGN"), icon: HandCoins, tone: "primary", wide: true },
    { id: "zar-paid-out", label: "ZAR paid out", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "ZAR"), "ZAR"), icon: HandCoins, tone: "secondary", wide: true },
    { id: "sales", label: "Number of sales", value: count(d.sales.count), icon: Receipt, tone: "warning" },
    { id: "average-sale", label: "Average sale amount", value: formatUsd(d.sales.averageUsdMinorUnits), icon: ChartBar, tone: "neutral" },
    { id: "withdrawals", label: "Withdrawals out", value: formatUsd(d.cryptoWithdrawals.usdMinorUnits), icon: ArrowUpRight, tone: "error" },
  ];
}

export function networkStats(d: ApiDashboard): Kpi[] {
  return [
    { id: "active-merchants", label: "Active merchants", value: count(d.counts.activeMerchants), icon: Storefront, tone: "success" },
    { id: "pending-applications", label: "Pending applications", value: count(d.counts.pendingMerchants), icon: Storefront, tone: "warning" },
    { id: "suspended-merchants", label: "Suspended merchants", value: count(d.counts.suspendedMerchants), icon: Storefront, tone: "error" },
    { id: "total-customers", label: "Total customers", value: count(d.counts.totalCustomers), icon: UsersThree, tone: "primary" },
    { id: "new-customers", label: "New customers", value: count(d.counts.newCustomers), icon: UsersThree, tone: "secondary" },
  ];
}

export const payoutDays = (d: ApiDashboard): ChartDay[] =>
  d.series.map((point) => ({
    day: bucketLabel(point.bucket),
    values: {
      ngn: Math.round(usdOf(point.metrics, "PAYOUT", "NGN", "CUSTOMER")),
      zar: Math.round(usdOf(point.metrics, "PAYOUT", "ZAR", "CUSTOMER")),
      zarMerchants: Math.round(usdOf(point.metrics, "PAYOUT", "ZAR", "MERCHANT")),
    },
  }));

export const signupDays = (d: ApiDashboard): ChartDay[] =>
  d.series.map((point) => ({ day: bucketLabel(point.bucket), values: { signups: Number(point.customerSignups) } }));

export function inflowSources(d: ApiDashboard): InflowSource[] {
  const source = (id: string, label: string, audience?: string): InflowSource => {
    const rows = d.metrics.filter((m) => m.metric === "SALE_VOLUME" && isCoin(m.asset) && (!audience || m.audience === audience));
    const byCoin = new Map<Coin, { units: bigint; decimals: number; usd: number }>();
    for (const m of rows) {
      const coin = m.asset as Coin;
      const old = byCoin.get(coin) ?? { units: BigInt(0), decimals: m.decimals, usd: 0 };
      byCoin.set(coin, { units: old.units + BigInt(m.currentUnits), decimals: m.decimals, usd: old.usd + Number(m.usdMinorUnits ?? 0) });
    }
    const total = [...byCoin.values()].reduce((sum, v) => sum + v.usd, 0);
    return {
      id,
      label,
      total: compactUsd(total),
      items: [...byCoin]
        .sort((a, b) => b[1].usd - a[1].usd)
        .map(([coin, v]) => ({
          coin,
          name: COIN_NAME[coin],
          share: total ? Math.round((v.usd / total) * 100) : 0,
          value: formatUsd(String(Math.round(v.usd))),
          amount: formatCrypto(v.units.toString(), v.decimals, coin),
        })),
    };
  };
  return [source("all", "From Customers & Merchant"), source("customers", "From Customers", "CUSTOMER"), source("merchants", "From Merchant", "MERCHANT")];
}

export const merchantVolume = (d: ApiDashboard): MerchantVolume[] =>
  d.topMerchants.slice(0, 10).map((m) => ({
    id: m.merchantId,
    name: m.name,
    initials: m.name
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] ?? "")
      .join("")
      .toUpperCase(),
    volume: Math.round(Number(m.usdMinorUnits) / 1000) / 100,
  }));

const usdTotal = (metrics: readonly ApiMetric[], metric: string, audience: string) =>
  String(metrics.filter((m) => m.metric === metric && m.audience === audience).reduce((sum, m) => sum + Number(m.usdMinorUnits ?? 0), 0));

export function merchantOverviewKpis(d: ApiDashboard): Kpi[] {
  return [
    { id: "sold", label: "Sold to Ovashap", value: formatUsd(usdTotal(d.metrics, "SALE_VOLUME", "MERCHANT")), icon: Coins, tone: "primary", wide: true, caption: "Merchants’ own crypto, at the wallet trade rate" },
    { id: "ngn-withdrawn", label: "NGN withdrawn", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "NGN", "MERCHANT"), "NGN"), icon: HandCoins, tone: "primary", wide: true, caption: "Sub-account and earnings withdrawals" },
    { id: "zar-withdrawn", label: "ZAR withdrawn", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "ZAR", "MERCHANT"), "ZAR"), icon: HandCoins, tone: "secondary", wide: true, caption: "Sub-account and earnings withdrawals" },
    { id: "deposits", label: "Deposits in", value: formatUsd(usdTotal(d.metrics, "CRYPTO_DEPOSIT", "MERCHANT")), icon: Receipt, tone: "warning", caption: "Into merchant sub-accounts" },
    { id: "swaps", label: "Swaps", value: formatUsd(usdTotal(d.metrics, "WALLET_TRADE", "MERCHANT")), icon: ChartBar, tone: "neutral", caption: "Between their own wallets" },
    { id: "crypto-withdrawn", label: "Crypto withdrawn", value: formatUsd(usdTotal(d.metrics, "CRYPTO_WITHDRAWAL", "MERCHANT")), icon: ArrowUpRight, tone: "error", caption: "To external addresses" },
  ];
}

export function merchantOverviewStats(d: ApiDashboard, rejected: number): Kpi[] {
  return [
    { id: "active", label: "Active merchants", value: count(d.counts.activeMerchants), icon: Storefront, tone: "success" },
    { id: "pending", label: "Pending applications", value: count(d.counts.pendingMerchants), icon: Storefront, tone: "warning" },
    { id: "suspended", label: "Suspended merchants", value: count(d.counts.suspendedMerchants), icon: Storefront, tone: "error" },
    { id: "rejected", label: "Rejected", value: count(String(rejected)), icon: UsersThree, tone: "secondary" },
  ];
}

export const merchantWithdrawalDays = (d: ApiDashboard): ChartDay[] =>
  d.series.map((point) => ({
    day: bucketLabel(point.bucket),
    values: { ngn: Math.round(usdOf(point.metrics, "PAYOUT", "NGN", "MERCHANT")), zar: Math.round(usdOf(point.metrics, "PAYOUT", "ZAR", "MERCHANT")) },
  }));

export function customerOverviewKpis(d: ApiDashboard): Kpi[] {
  return [
    { id: "bought", label: "Crypto bought", value: formatUsd(usdTotal(d.metrics, "SALE_VOLUME", "CUSTOMER")), icon: Coins, tone: "primary", wide: true },
    { id: "ngn-paid-out", label: "NGN paid out", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "NGN", "CUSTOMER"), "NGN"), icon: HandCoins, tone: "primary", wide: true },
    { id: "zar-paid-out", label: "ZAR paid out", value: formatFiat(fiatTotal(d.metrics, "PAYOUT", "ZAR", "CUSTOMER"), "ZAR"), icon: HandCoins, tone: "secondary", wide: true },
    { id: "sales", label: "Customer sales", value: count(d.sales.count), icon: Receipt, tone: "warning" },
    { id: "average-sale", label: "Average customer sale", value: formatUsd(d.sales.averageUsdMinorUnits), icon: ChartBar, tone: "neutral" },
    { id: "withdrawals", label: "Withdrawals out", value: formatUsd(usdTotal(d.metrics, "CRYPTO_WITHDRAWAL", "CUSTOMER")), icon: ArrowUpRight, tone: "error" },
  ];
}

export function customerOverviewStats(d: ApiDashboard, suspended: number): Kpi[] {
  return [
    { id: "total", label: "Total customers", value: count(d.counts.totalCustomers), icon: Storefront, tone: "success" },
    { id: "new", label: "New customers", value: count(d.counts.newCustomers), icon: Storefront, tone: "warning" },
    { id: "pending", label: "Pending approval", value: count(d.counts.pendingCustomers), icon: Storefront, tone: "error" },
    { id: "approved", label: "Approved", value: count(d.counts.activeCustomers), icon: UsersThree, tone: "primary" },
    { id: "suspended", label: "Suspended", value: count(String(suspended)), icon: UsersThree, tone: "secondary" },
  ];
}

export const customerPayoutDays = (d: ApiDashboard): ChartDay[] =>
  d.series.map((point) => ({
    day: bucketLabel(point.bucket),
    values: { ngn: Math.round(usdOf(point.metrics, "PAYOUT", "NGN", "CUSTOMER")), zar: Math.round(usdOf(point.metrics, "PAYOUT", "ZAR", "CUSTOMER")) },
  }));

export type DashboardFilter = { period: DashboardPeriod; merchantId?: string; asset?: string; currency?: string };

export const useAdminDashboard = (filter: DashboardFilter) =>
  useQuery<ApiDashboard, APIError>({
    queryKey: ["dashboard", filter],
    queryFn: async () => (await fetcher<{ businessDashboard: ApiDashboard }>(BUSINESS_DASHBOARD_QUERY, { filter })).businessDashboard,
    placeholderData: keepPreviousData,
  });

const FIATS: readonly string[] = ["NGN", "ZAR"];

function groupByCoin(rows: readonly ApiTreasury[]): WalletBalance[] {
  const groups = new Map<Coin, { total: number; networks: string[] }>();
  for (const r of rows) {
    const coin = r.asset as Coin;
    const group = groups.get(coin) ?? { total: 0, networks: [] };
    group.total += unitsToNumber(r.spendableUnits, r.decimals);
    group.networks.push(networkName(r.network));
    groups.set(coin, group);
  }
  return [...groups].map(([coin, group]) => ({
    id: coin.toLowerCase(),
    coin,
    network: group.networks.join(" · "),
    amount: group.total.toLocaleString("en-US", { maximumFractionDigits: 4 }),
    status: "ok" as const,
  }));
}

export const useTreasury = () =>
  useQuery<ApiTreasury[], APIError, { providers: ProviderBalance[]; wallets: WalletBalance[] }>({
    queryKey: ["treasury"],
    queryFn: async () => (await fetcher<{ treasuryBalances: ApiTreasury[] }>(TREASURY_BALANCES_QUERY)).treasuryBalances,
    select: (rows) => ({
      providers: rows
        .filter((r) => FIATS.includes(r.asset))
        .map((r) => ({
          id: r.asset.toLowerCase(),
          title: `${r.asset} provider balance`,
          amount: formatFiat(r.spendableUnits, r.asset),
          status: "healthy" as const,
          alert: r.simulated ? "Simulated" : "",
        })),
      wallets: groupByCoin(rows.filter((r) => isCoin(r.asset))),
    }),
  });
