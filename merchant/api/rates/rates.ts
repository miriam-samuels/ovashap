"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  MY_MERCHANT_PRICING_HISTORY_QUERY,
  MY_MERCHANT_PRICING_QUERY,
  SET_MERCHANT_RATE_MUTATION,
  WALLET_TRADE_RATES_QUERY,
} from "./document";
import type { RateChange, RatePair, WalletTradeRate } from "@/content/rates";
import { clockTime, relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";
import type { Coin, Fiat, WalletId } from "@/types/dashboard";

type ApiChange = {
  id: string;
  asset: string;
  currency: string;
  source: string;
  oldBaseRate: string | null;
  newBaseRate: string | null;
  oldCustomerRate: string | null;
  newCustomerRate: string;
  legacy: boolean;
  createdAt: string;
};

type ApiPricing = {
  asset: string;
  currency: string;
  baseRate: { id: string; rate: string; version: number };
  customerRate: string;
  version: number;
  lastChange: ApiChange | null;
};

type ApiWalletTradeRate = {
  id: string;
  fromAsset: string;
  toAsset: string;
  rate: string | null;
  rateNumerator: string | null;
  rateDenominator: string | null;
};

const num = (rate: string | null | undefined) => (rate ? Number(rate) : 0);
const pairId = (asset: string, currency: string) => `${asset}-${currency}`.toLowerCase();
const changedAt = (iso: string) => `${relativeDay(iso)}, ${clockTime(iso)}`;

function toPair(p: ApiPricing): RatePair {
  const last = p.lastChange;
  const movedByBase = last && last.source === "BASE" && !last.legacy && last.oldBaseRate && last.oldCustomerRate;
  return {
    id: pairId(p.asset, p.currency),
    coin: p.asset as Coin,
    fiat: p.currency as Fiat,
    base: num(p.baseRate.rate),
    yours: num(p.customerRate),
    was: movedByBase ? { base: num(last.oldBaseRate), yours: num(last.oldCustomerRate) } : undefined,
    updated: last ? changedAt(last.createdAt) : "—",
    version: p.version,
    baseRateId: p.baseRate.id,
    baseVersion: p.baseRate.version,
  };
}

function toChange(c: ApiChange): RateChange {
  const base = c.oldBaseRate && c.oldBaseRate !== c.newBaseRate ? ([num(c.oldBaseRate), num(c.newBaseRate)] as const) : ([num(c.newBaseRate)] as const);
  return {
    id: c.id,
    on: new Date(c.createdAt),
    date: changedAt(c.createdAt),
    pairId: pairId(c.asset, c.currency),
    coin: c.asset as Coin,
    fiat: c.currency as Fiat,
    by: c.source === "MERCHANT" ? "You" : "Base rate update",
    base,
    yours: [num(c.oldCustomerRate ?? c.newCustomerRate), num(c.newCustomerRate)],
  };
}

const FIATS: readonly string[] = ["NGN", "ZAR"];
const usedFor = (from: string, to: string) =>
  FIATS.includes(to) ? (FIATS.includes(from) ? "Convert" : "Sell · Convert") : "Swap";

function toWalletTradeRate(r: ApiWalletTradeRate): WalletTradeRate {
  const rate = r.rate ? Number(r.rate) : r.rateNumerator && r.rateDenominator ? Number(r.rateNumerator) / Number(r.rateDenominator) : 0;
  return { from: r.fromAsset as WalletId, to: r.toAsset as WalletId, rate, usedFor: usedFor(r.fromAsset, r.toAsset), updated: "—" };
}

export const useMyRates = () => {
  return useQuery<ApiPricing[], APIError, RatePair[]>({
    queryKey: ["rates"],
    queryFn: async () => {
      const data = await fetcher<{ myMerchantPricing: ApiPricing[] }>(MY_MERCHANT_PRICING_QUERY);
      return data.myMerchantPricing;
    },
    select: (pricing) => pricing.map(toPair),
  });
};

export const useRateHistory = () => {
  return useQuery<ApiChange[], APIError, RateChange[]>({
    queryKey: ["rateHistory"],
    queryFn: async () => {
      const data = await fetcher<{ myMerchantPricingHistory: { nodes: ApiChange[] } }>(MY_MERCHANT_PRICING_HISTORY_QUERY, {
        filter: { first: 100 },
      });
      return data.myMerchantPricingHistory.nodes;
    },
    select: (changes) => changes.map(toChange),
  });
};

export const useSetMerchantRate = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { pair: RatePair; yours: number }>({
    mutationFn: async ({ pair, yours }) => {
      await fetcher(SET_MERCHANT_RATE_MUTATION, {
        input: {
          asset: pair.coin,
          currency: pair.fiat,
          rate: yours.toFixed(2),
          expectedVersion: pair.version,
          expectedBaseRateId: pair.baseRateId,
          expectedBaseVersion: pair.baseVersion,
        },
      });
    },
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: ["rates"] });
      void queryClient.invalidateQueries({ queryKey: ["rateHistory"] });
    },
  });
};

export const useWalletTradeRates = () => {
  return useQuery<ApiWalletTradeRate[], APIError, WalletTradeRate[]>({
    queryKey: ["walletTradeRates"],
    queryFn: async () => {
      const data = await fetcher<{ walletTradeRates: ApiWalletTradeRate[] }>(WALLET_TRADE_RATES_QUERY);
      return data.walletTradeRates;
    },
    select: (rates) => rates.map(toWalletTradeRate),
  });
};
