"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { useMerchants } from "@/api/merchants/merchants";
import {
  ADMIN_PRICING_HISTORY_QUERY,
  ADMIN_PRICING_QUERY,
  ADMIN_WALLET_TRADE_RATES_QUERY,
  RESET_MERCHANT_BASE_RATE_MUTATION,
  SET_BASE_RATE_MUTATION,
  SET_SALE_MINIMUM_MUTATION,
  SET_WALLET_TRADE_RATE_MUTATION,
} from "./document";
import type { DefaultRate, PairBase, RateChange, RateOverride, WalletTradeRate } from "@/content/rates";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import { formatMoney, percentChange } from "@/lib/format";
import type { APIError } from "@/types/api";
import type { Coin, Fiat } from "@/types/dashboard";

type ApiBaseRate = { id: string; merchantId: string | null; asset: Coin; currency: Fiat; rate: string; version: number };
type ApiMinimum = { asset: Coin; amount: string; version: number };
export type ApiPricing = { merchantId: string | null; rates: ApiBaseRate[]; minimums: ApiMinimum[] };
type ApiChange = {
  id: string;
  createdAt: string;
  action: string;
  scope: string;
  merchantId: string | null;
  merchantName: string | null;
  asset: string | null;
  currency: string | null;
  oldRate: string | null;
  newRate: string | null;
};
type ApiWalletRate = {
  wallet: { id: string; fromAsset: string; toAsset: string; rate: string | null; rateBaseAsset: string; rateQuoteAsset: string; rateSource: string; rateVersion: number };
  updatedAt: string | null;
  defaultRate: string | null;
  defaultVersion: number | null;
};

const stamp = (iso: string) => (daysAgo(iso) === 0 ? `Today, ${clockTime(iso)}` : relativeDay(iso));
const FIATS: readonly string[] = ["NGN", "ZAR"];
const money = (asset: string, rate: string | null) => {
  if (rate === null) return "—";
  return FIATS.includes(asset) ? formatMoney(asset as Fiat, Number(rate)) : `${rate} ${asset}`;
};

export const usePricing = (merchantId?: string) =>
  useQuery<ApiPricing, APIError>({
    queryKey: ["pricing", merchantId ?? "default"],
    queryFn: async () => (await fetcher<{ adminPricing: ApiPricing }>(ADMIN_PRICING_QUERY, { merchantId: merchantId ?? null })).adminPricing,
  });

export const usePricingHistory = (merchantId?: string) =>
  useQuery<ApiChange[], APIError>({
    queryKey: ["pricingHistory", merchantId ?? "all"],
    queryFn: async () =>
      (await fetcher<{ adminPricingHistory: { nodes: ApiChange[] } }>(ADMIN_PRICING_HISTORY_QUERY, { filter: { first: 100, merchantId } })).adminPricingHistory
        .nodes,
  });

export function useDefaultRates() {
  const pricing = usePricing().data;
  const history = usePricingHistory().data ?? [];
  const active = useMerchants().data?.counts.Active ?? 0;
  const rates = pricing?.rates ?? [];
  const rows: DefaultRate[] = rates
    .filter((r) => !r.merchantId)
    .map((r) => {
      const overrides = rates.filter((o) => o.merchantId && o.asset === r.asset && o.currency === r.currency).length;
      const last = history.find((h) => h.scope === "DEFAULT" && h.asset === r.asset && h.currency === r.currency);
      return {
        pair: `${r.asset} → ${r.currency}`,
        coin: r.asset,
        currency: r.currency,
        rate: Number(r.rate),
        updated: last ? stamp(last.createdAt) : "—",
        merchants: Math.max(0, active - overrides),
        overrides,
        version: r.version,
      };
    });
  return { rows, loading: !pricing };
}

export function useRateOverrides() {
  const rates = usePricing().data?.rates ?? [];
  const history = usePricingHistory().data ?? [];
  const names = new Map((useMerchants().data?.merchants ?? []).map((m) => [m.id, m.name]));
  const rows: RateOverride[] = rates
    .filter((r) => r.merchantId)
    .map((r) => {
      const fallback = rates.find((d) => !d.merchantId && d.asset === r.asset && d.currency === r.currency);
      const last = history.find((h) => h.merchantId === r.merchantId && h.asset === r.asset && h.currency === r.currency);
      return {
        merchantId: r.merchantId!,
        version: r.version,
        merchant: names.get(r.merchantId!) ?? "Merchant",
        pair: `${r.asset} → ${r.currency}`,
        coin: r.asset,
        currency: r.currency,
        rate: Number(r.rate),
        defaultRate: Number(fallback?.rate ?? r.rate),
        updated: last ? stamp(last.createdAt) : "—",
      };
    });
  return rows;
}

export function useRateHistory() {
  return (usePricingHistory().data ?? []).flatMap((h): RateChange[] =>
    h.asset && h.currency
      ? [
          {
            id: h.id,
            date: `${relativeDay(h.createdAt)}, ${clockTime(h.createdAt)}`,
            pair: `${h.asset} → ${h.currency}`,
            base: h.asset as PairBase,
            scope: h.scope === "DEFAULT" ? "Default" : (h.merchantName ?? "Override"),
            old: money(h.currency, h.oldRate),
            next: money(h.currency, h.newRate),
            inRange: daysAgo(h.createdAt) <= 30,
          },
        ]
      : [],
  );
}

export const useWalletTradeRates = () =>
  useQuery<ApiWalletRate[], APIError, WalletTradeRate[]>({
    queryKey: ["walletTradeRates"],
    queryFn: async () => (await fetcher<{ adminWalletTradeRates: ApiWalletRate[] }>(ADMIN_WALLET_TRADE_RATES_QUERY)).adminWalletTradeRates,
    select: (rows) =>
      rows.map(({ wallet: w, updatedAt, defaultRate, defaultVersion }) => {
        const rate = w.rate ?? defaultRate;
        const same = !w.rate || !defaultRate || Number(w.rate) === Number(defaultRate);
        return {
          pair: `${w.fromAsset} → ${w.toAsset}`,
          base: w.fromAsset as PairBase,
          rate: money(w.rateQuoteAsset, rate),
          plain: rate ?? "",
          updated: updatedAt ? stamp(updatedAt) : "—",
          defaultRate: money(w.rateQuoteAsset, defaultRate),
          diff: same ? "Same" : percentChange(Number(w.rate), Number(defaultRate)),
          fromAsset: w.fromAsset,
          toAsset: w.toAsset,
          version: w.rateVersion,
          defaultVersion: defaultVersion ?? undefined,
        };
      }),
  });

const usePricingChange = <T,>(mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation<unknown, APIError, T>({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["pricing"] });
      void queryClient.invalidateQueries({ queryKey: ["pricingHistory"] });
      void queryClient.invalidateQueries({ queryKey: ["walletTradeRates"] });
    },
  });
};

export const useSetBaseRate = () =>
  usePricingChange<{ asset: Coin; currency: Fiat; merchantId?: string; rate: string; version?: number }>(({ asset, currency, merchantId, rate, version }) =>
    fetcher(SET_BASE_RATE_MUTATION, { input: { asset, currency, merchantId: merchantId ?? null, rate: rate.replace(/,/g, ""), expectedVersion: version ?? 0 } }),
  );

export const useResetBaseRate = () =>
  usePricingChange<{ asset: Coin; currency: Fiat; merchantId: string; version?: number }>(({ asset, currency, merchantId, version }) =>
    fetcher(RESET_MERCHANT_BASE_RATE_MUTATION, { input: { asset, currency, merchantId, expectedVersion: version ?? 0 } }),
  );

export const useSetMinimums = () =>
  usePricingChange<{ asset: Coin; amount: string; version?: number }[]>(async (changes) => {
    for (const { asset, amount, version } of changes) {
      await fetcher(SET_SALE_MINIMUM_MUTATION, { input: { asset, amount: amount.replace(/,/g, ""), expectedVersion: version ?? 0 } });
    }
  });

export const useSetWalletTradeRate = () =>
  usePricingChange<{ row: WalletTradeRate; rate: string | null; reason: string }>(({ row, rate, reason }) =>
    fetcher(SET_WALLET_TRADE_RATE_MUTATION, {
      input: {
        fromAsset: row.fromAsset,
        toAsset: row.toAsset,
        rate: rate === null ? null : rate.replace(/,/g, ""),
        expectedVersion: row.version ?? 0,
        expectedDefaultVersion: row.defaultVersion ?? null,
        reason,
      },
    }),
  );

