"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  CUSTOMER_MARKET_SELECTION_QUERY,
  MERCHANT_WALLET_ACCESS_QUERY,
  PLATFORM_WALLET_CATALOGUE_QUERY,
  SET_CUSTOMER_MARKET_SELECTION_MUTATION,
  SET_WALLET_ACCESS_MUTATION,
} from "./document";
import type { CoinSetting, CurrencySetting } from "@/content/merchant-detail";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";

type Rule = { id: string; asset: string; network: string };
export type WalletAccess = {
  id: string;
  routeId: string;
  audience: string;
  enabled: boolean;
  depositsEnabled: boolean;
  tradingEnabled: boolean;
  withdrawalsEnabled: boolean;
  minimumDepositOverrideUnits: string | null;
  minimumWithdrawalOverrideUnits: string | null;
  version: number;
};
type MarketRoute = { rule: Rule; access: WalletAccess | null; platformEnabled: boolean; holders: number };
export type MarketSelection = { merchantId: string; version: string; routes: MarketRoute[] };

const COINS = ["USDT", "USDC", "BTC", "ETH"] as const;
const CURRENCIES: readonly CurrencySetting[] = [
  { code: "NGN", name: "Nigerian naira", on: false },
  { code: "ZAR", name: "South African rand", on: false },
];

export const selectedRoutes = (selection: MarketSelection) => new Set(selection.routes.filter((r) => r.access?.enabled).map((r) => r.rule.id));

export function assetSettings(selection: MarketSelection) {
  const on = selectedRoutes(selection);
  const coins: (CoinSetting & { holders: number })[] = COINS.flatMap((coin) => {
    const routes = selection.routes.filter((r) => r.rule.asset === coin);
    return routes.length
      ? [{ coin, on: routes.some((r) => on.has(r.rule.id)), networks: routes.map((r) => networkName(r.rule.network)), holders: routes.reduce((sum, r) => sum + r.holders, 0) }]
      : [];
  });
  const currencies = CURRENCIES.filter((c) => selection.routes.some((r) => r.rule.asset === c.code)).map((c) => ({
    ...c,
    on: selection.routes.some((r) => r.rule.asset === c.code && on.has(r.rule.id)),
  }));
  return { coins, currencies };
}

export function withAsset(selection: MarketSelection, asset: string, enabled: boolean) {
  const ids = selectedRoutes(selection);
  for (const r of selection.routes) {
    if (r.rule.asset !== asset) continue;
    if (enabled) ids.add(r.rule.id);
    else ids.delete(r.rule.id);
  }
  return [...ids].sort();
}

export const useMarketSelection = (merchantId: string) =>
  useQuery<MarketSelection, APIError>({
    queryKey: ["marketSelection", merchantId],
    queryFn: async () =>
      (await fetcher<{ customerMarketSelection: MarketSelection }>(CUSTOMER_MARKET_SELECTION_QUERY, { merchantId })).customerMarketSelection,
  });

export const useSetMarketSelection = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { selection: MarketSelection; routeIds: string[]; reason: string }>({
    mutationFn: async ({ selection, routeIds, reason }) => {
      await fetcher(SET_CUSTOMER_MARKET_SELECTION_MUTATION, {
        input: { merchantId: selection.merchantId, routeIds, expectedVersion: selection.version, reason },
      });
    },
    onSuccess: (_, { selection }) => void queryClient.invalidateQueries({ queryKey: ["marketSelection", selection.merchantId] }),
  });
};

export const useWalletAccess = (merchantId: string) =>
  useQuery<WalletAccess[], APIError>({
    queryKey: ["walletAccess", merchantId],
    queryFn: async () => (await fetcher<{ merchantWalletAccess: WalletAccess[] }>(MERCHANT_WALLET_ACCESS_QUERY, { merchantId })).merchantWalletAccess,
  });

export const useCatalogueRoutes = () =>
  useQuery<{ id: string; asset: string; network: string; enabled: boolean; configured: boolean }[], APIError>({
    queryKey: ["catalogueRoutes"],
    queryFn: async () =>
      (await fetcher<{ platformWalletCatalogue: { routes: { id: string; asset: string; network: string; enabled: boolean; configured: boolean }[] } }>(
        PLATFORM_WALLET_CATALOGUE_QUERY,
      )).platformWalletCatalogue.routes,
  });

export const useSetWalletAccess = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { merchantId: string; routeIds: readonly string[]; enabled: boolean; current: readonly WalletAccess[]; reason: string }>({
    mutationFn: async ({ merchantId, routeIds, enabled, current, reason }) => {
      for (const routeId of routeIds) {
        const prior = current.find((a) => a.routeId === routeId && a.audience === "MERCHANT");
        await fetcher(SET_WALLET_ACCESS_MUTATION, {
          input: {
            merchantId,
            audience: "MERCHANT",
            routeId,
            enabled,
            depositsEnabled: enabled,
            tradingEnabled: enabled,
            withdrawalsEnabled: prior?.withdrawalsEnabled ?? true,
            minimumDepositOverrideUnits: prior?.minimumDepositOverrideUnits ?? null,
            minimumWithdrawalOverrideUnits: prior?.minimumWithdrawalOverrideUnits ?? null,
            expectedVersion: prior?.version ?? 0,
            reason,
          },
        });
      }
    },
    onSuccess: (_, { merchantId }) => void queryClient.invalidateQueries({ queryKey: ["walletAccess", merchantId] }),
  });
};
