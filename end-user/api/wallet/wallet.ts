"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";
import { prepareBankDraft } from "@/api/destinations/destinations";
import { fetcher } from "@/api/graphql-client";
import { isCoin, isFiat, toApiNetwork, toNetworkId } from "@/lib/networks";
import {
  ACTIVITY_DETAIL_QUERY,
  ACTIVITY_QUERY,
  CONFIRM_CUSTOMER_SALE_MUTATION,
  CRYPTO_WALLET_ADDRESSES_QUERY,
  PREPARE_CUSTOMER_SALE_MUTATION,
  REQUEST_CRYPTO_DEPOSIT_ADDRESS_MUTATION,
  WALLET_QUERY,
} from "./document";
import { type Activity, type ActivityStatus, COIN_ORDER, type Holding, type NetworkId, type PayoutAccount } from "@/content/wallet";
import { unitsToNumber } from "@/lib/money";
import type { APIError } from "@/types/api";
import type { Coin, Fiat } from "@/types/dashboard";

export type ApiRoute = {
  asset: string;
  network: string;
  decimals: number;
  minimumDepositUnits: string;
  minimumWithdrawalUnits: string;
  confirmations: number;
  depositsEnabled: boolean;
  tradingEnabled: boolean;
  withdrawalsEnabled: boolean;
};

export type SaleMarket = {
  asset: string;
  network: string;
  decimals: number;
  currency: string;
  customerRate: string;
  minimumCryptoAmount: string;
  simulated: boolean;
};

type ApiWallet = {
  walletLedgerBalances: { asset: string; network: string; bucket: string; units: string }[];
  walletRouteRules: ApiRoute[];
  customerSaleMarkets: SaleMarket[];
};

type ApiActivity = {
  key: string;
  id: string;
  domain: string;
  financialStatus: string;
  displayStatus: string;
  isDisputed: boolean;
  createdAt: string;
  completedAt: string | null;
  asset: string;
  network: string;
  decimals: number | null;
  amountUnits: string;
  toAsset: string | null;
  toDecimals: number | null;
  toUnits: string | null;
  feeUnits: string;
  netUnits: string;
};

export type CryptoAddress = {
  id: string;
  asset: string;
  network: string;
  address: string | null;
  status: string;
  simulated: boolean;
  funding: { decimals: number; minimumDepositUnits: string; requiredConfirmations: number };
};

export type SaleQuote = {
  id: string;
  asset: string;
  network: string;
  decimals: number;
  cryptoUnits: string;
  currency: string;
  payoutMinorUnits: string;
  customerRate: string;
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  simulated: boolean;
};

export type WalletData = {
  holdings: Holding[];
  rates: Record<Fiat, Record<Coin, number>>;
  markets: SaleMarket[];
  routes: ApiRoute[];
  loading: boolean;
};

const NO_RATES = (): Record<Fiat, Record<Coin, number>> => ({
  NGN: { USDT: 0, USDC: 0, BTC: 0, ETH: 0 },
  ZAR: { USDT: 0, USDC: 0, BTC: 0, ETH: 0 },
});

export function useWalletData(): WalletData {
  const query = useQuery<ApiWallet, APIError>({ queryKey: ["wallet"], queryFn: () => fetcher<ApiWallet>(WALLET_QUERY) });

  return useMemo(() => {
    const data = query.data;
    const routes = data?.walletRouteRules ?? [];
    const balances = data?.walletLedgerBalances ?? [];
    const markets = data?.customerSaleMarkets ?? [];

    const holdings: Holding[] = [];
    for (const route of routes) {
      const network = toNetworkId(route.asset, route.network);
      if (!isCoin(route.asset) || !network) continue;
      const units = balances.find((b) => b.asset === route.asset && b.network === route.network && b.bucket === "AVAILABLE")?.units;
      const amount = unitsToNumber(units, route.decimals);
      if (!amount && !route.depositsEnabled && !route.tradingEnabled) continue;
      holdings.push({ id: `${route.asset}-${network}`.toLowerCase(), coin: route.asset, network, amount });
    }
    holdings.sort((a, b) => COIN_ORDER.indexOf(a.coin) - COIN_ORDER.indexOf(b.coin));

    const rates = NO_RATES();
    for (const m of markets) {
      if (isCoin(m.asset) && isFiat(m.currency) && !rates[m.currency][m.asset]) rates[m.currency][m.asset] = Number(m.customerRate);
    }
    return { holdings, rates, markets, routes, loading: query.isPending };
  }, [query.data, query.isPending]);
}

export const routeFor = (routes: readonly ApiRoute[], holding: Holding) =>
  routes.find((r) => r.asset === holding.coin && r.network === toApiNetwork(holding.network));

export const marketFor = (markets: readonly SaleMarket[], holding: Holding, currency: Fiat) =>
  markets.find((m) => m.asset === holding.coin && m.network === toApiNetwork(holding.network) && m.currency === currency);

const KINDS: Record<string, Activity["kind"]> = { SALE: "sale", CRYPTO_DEPOSIT: "deposit", CRYPTO_WITHDRAWAL: "withdrawal" };

function statusOf(financialStatus: string, kind: Activity["kind"]): ActivityStatus {
  switch (financialStatus) {
    case "COMPLETED":
      return kind === "deposit" ? "Credited" : "Completed";
    case "FAILED":
    case "CANCELLED":
    case "REVERSED":
    case "REFUNDED":
      return "Failed";
    default:
      return kind === "deposit" ? "Confirming" : kind === "withdrawal" ? "Sending" : "Processing";
  }
}

const dateOf = (iso: string) => iso.slice(0, 10);
const timeOf = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

function toActivity(a: ApiActivity): Activity | null {
  const kind = KINDS[a.domain];
  const network = toNetworkId(a.asset, a.network);
  if (!kind || !network || !isCoin(a.asset)) return null;
  const own = statusOf(a.financialStatus, kind);
  const base = {
    id: a.id,
    key: a.key,
    coin: a.asset,
    network,
    amount: unitsToNumber(a.amountUnits, a.decimals ?? 0),
    status: a.isDisputed ? ("Disputed" as const) : own,
    date: dateOf(a.createdAt),
    time: timeOf(a.createdAt),
  };
  if (kind === "sale") {
    const currency = isFiat(a.toAsset) ? a.toAsset : "NGN";
    return { ...base, kind, payout: { currency, amount: unitsToNumber(a.toUnits, a.toDecimals ?? 2) }, account: "", accountName: "", before: a.isDisputed ? own : undefined };
  }
  if (kind === "deposit") return { ...base, kind, hash: "" };
  return { ...base, kind, to: "", hash: "", fee: unitsToNumber(a.feeUnits, a.decimals ?? 0) };
}

export const useActivityList = (options: { refetchInterval?: number | false } = {}) =>
  useQuery<ApiActivity[], APIError, Activity[]>({
    ...options,
    queryKey: ["activity"],
    queryFn: async () =>
      (await fetcher<{ activityTransactions: { nodes: ApiActivity[] } }>(ACTIVITY_QUERY, { filter: { scope: "CUSTOMER" }, first: 100 }))
        .activityTransactions.nodes,
    select: (nodes) =>
      nodes
        .map(toActivity)
        .filter((item): item is Activity => item !== null)
        .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`)),
  });

type ApiActivityDetail = {
  key: string;
  completedAt: string | null;
  simulated: boolean;
  address: string | null;
  transactionHash: string | null;
  bankName: string | null;
  accountMasked: string | null;
  accountName: string | null;
  confirmations: number | null;
  requiredConfirmations: number | null;
  reason: string | null;
};

function withDetail(item: Activity, d: ApiActivityDetail): Activity {
  const done = d.completedAt ? timeOf(d.completedAt) : null;
  const hash = d.transactionHash ?? "";
  switch (item.kind) {
    case "sale":
      return {
        ...item,
        account: [d.bankName, d.accountMasked].filter(Boolean).join(" ") || item.account,
        accountName: d.accountName ?? item.accountName,
        times: [item.time, item.time, done, done],
      };
    case "withdrawal":
      return { ...item, to: d.address ?? item.to, hash, times: [item.time, item.time, done] };
    case "deposit":
      return {
        ...item,
        hash,
        confirmations:
          d.requiredConfirmations && item.status === "Confirming"
            ? { done: d.confirmations ?? 0, needed: d.requiredConfirmations, left: "" }
            : item.confirmations,
      };
  }
}

export const useActivityDetail = (item: Activity | undefined) =>
  useQuery<ApiActivityDetail, APIError, Activity | undefined>({
    queryKey: ["activityDetail", item?.key],
    queryFn: async () => (await fetcher<{ activityTransaction: ApiActivityDetail }>(ACTIVITY_DETAIL_QUERY, { key: item!.key })).activityTransaction,
    select: (detail) => (item ? withDetail(item, detail) : undefined),
    enabled: Boolean(item?.key),
    refetchInterval: item && ["Processing", "Sending", "Confirming"].includes(item.status) ? 10_000 : false,
  });

export const saleStatus = (status: string) => statusOf(status, "sale");
export const withdrawalStatus = (status: string) => statusOf(status, "withdrawal");

export const useCryptoAddresses = () =>
  useQuery<CryptoAddress[], APIError>({
    queryKey: ["cryptoAddresses"],
    queryFn: async () => (await fetcher<{ cryptoWalletAddresses: CryptoAddress[] }>(CRYPTO_WALLET_ADDRESSES_QUERY)).cryptoWalletAddresses,
  });

export function useDepositAddress(coin: Coin, network: NetworkId) {
  const apiNetwork = toApiNetwork(network);
  const list = useCryptoAddresses();
  const request = useRequestDepositAddress();
  const found = list.data?.find((a) => a.asset === coin && a.network === apiNetwork);
  const asked = useRef("");
  const route = `${coin}:${apiNetwork}`;
  const { mutate } = request;
  useEffect(() => {
    if (!list.isSuccess || found || asked.current === route) return;
    asked.current = route;
    mutate({ asset: coin, network: apiNetwork });
  }, [list.isSuccess, found, route, coin, apiNetwork, mutate]);
  return { address: found ?? request.data, error: list.error ?? request.error };
}

export const useRequestDepositAddress = () => {
  const queryClient = useQueryClient();
  return useMutation<CryptoAddress, APIError, { asset: string; network: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ requestCryptoDepositAddress: CryptoAddress }>(REQUEST_CRYPTO_DEPOSIT_ADDRESS_MUTATION, { input })).requestCryptoDepositAddress,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["cryptoAddresses"] }),
  });
};

export type SaleRequest = {
  coin: Coin;
  network: NetworkId;
  cryptoUnits: string;
  currency: Fiat;
  account: PayoutAccount;
};

export const usePrepareSale = () =>
  useMutation<SaleQuote, APIError, SaleRequest>({
    mutationFn: async ({ coin, network, cryptoUnits, currency, account }) => {
      const destination = account.id ? { destinationId: account.id } : { destinationDraftId: (await prepareBankDraft(account)).id };
      const data = await fetcher<{ prepareCustomerSale: SaleQuote }>(PREPARE_CUSTOMER_SALE_MUTATION, {
        input: { idempotencyKey: crypto.randomUUID(), asset: coin, network: toApiNetwork(network), cryptoUnits, currency, ...destination },
      });
      return data.prepareCustomerSale;
    },
  });

export type ConfirmedSale = { id: string; status: string; createdAt: string; quote: SaleQuote };

export const useConfirmSale = () => {
  const queryClient = useQueryClient();
  return useMutation<ConfirmedSale, APIError, { quoteId: string; pin: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ confirmCustomerSale: ConfirmedSale }>(CONFIRM_CUSTOMER_SALE_MUTATION, { input })).confirmCustomerSale,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wallet"] });
      void queryClient.invalidateQueries({ queryKey: ["activity"] });
    },
  });
};
