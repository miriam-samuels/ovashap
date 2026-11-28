"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { approvalToken, sendApprovalCode } from "@/api/approvals";
import { fetcher } from "@/api/graphql-client";
import {
  CONFIRM_CRYPTO_WITHDRAWAL_MUTATION,
  CONFIRM_FIAT_WITHDRAWAL_MUTATION,
  CONFIRM_WALLET_TRADE_MUTATION,
  CRYPTO_WALLET_ADDRESSES_QUERY,
  CRYPTO_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY,
  FIAT_FUNDING_ACCOUNTS_QUERY,
  FIAT_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY,
  PREPARE_CRYPTO_WITHDRAWAL_MUTATION,
  PREPARE_FIAT_WITHDRAWAL_MUTATION,
  PREPARE_WALLET_TRADE_MUTATION,
  RECENT_CRYPTO_DESTINATIONS_QUERY,
  RECENT_FIAT_DESTINATIONS_QUERY,
  REQUEST_CRYPTO_DEPOSIT_ADDRESS_MUTATION,
  REQUEST_FIAT_FUNDING_ACCOUNT_MUTATION,
  WALLET_BALANCES_QUERY,
  WALLET_LEDGER_QUERY,
  WALLET_TRADE_APPROVAL_PAYLOAD_QUERY,
} from "./document";
import type { EarningKey, EarningMove, EarningMoveType } from "@/content/earnings";
import { type Wallet, type WalletId, WALLET_IDS, type WalletMovement, type WalletMovementType } from "@/content/wallets";
import { clockTime, relativeDay } from "@/lib/dates";
import { formatCrypto, formatFiat, unitsToNumber } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type {
  ApiLedgerEntry,
  ApiRoute,
  ApiWalletBalances,
  CryptoAddress,
  CryptoQuote,
  FiatFundingAccount,
  FiatQuote,
  MoneySource,
  RecentBank,
  TradeQuote,
} from "@/types/wallet-api";

const FIATS: readonly string[] = ["NGN", "ZAR"];
const isFiatAsset = (asset: string) => FIATS.includes(asset);

export const apiNetwork = (id: string) => ({ bnb: "bnb-chain" })[id] ?? id;

const BUCKETS = { wallet: "AVAILABLE", earnings: "EARNINGS_AVAILABLE" } as const;
const EARNING_CURRENCY: Record<EarningKey, "NGN" | "ZAR"> = { naira: "NGN", rand: "ZAR" };

const humanize = (kind: string) => kind.charAt(0) + kind.slice(1).toLowerCase().replace(/_/g, " ");
const at = (iso: string) => `${relativeDay(iso)}, ${clockTime(iso)}`;

type Siblings = (entry: ApiLedgerEntry) => string[];

const EARNINGS_NAME: Record<string, string> = { NGN: "Naira earnings", ZAR: "Rand earnings" };

function walletMoveType(entry: ApiLedgerEntry, amount: number, others: string[], fromEarnings = false): WalletMovementType {
  const kind = entry.kind.toUpperCase();
  const reference = entry.reference ?? "";
  if (kind.includes("WITHDRAW") || /withdraw/.test(reference)) return amount >= 0 ? "Deposit" : "Withdrawal";
  if (kind.includes("TRADE") && fromEarnings) return "Convert";
  if (kind.includes("TRADE")) return isFiatAsset(entry.asset) || others.some(isFiatAsset) ? "Sell" : "Swap";
  if (kind.includes("ADJUST")) return amount >= 0 ? "Top-up" : "Pull back";
  if (kind.includes("DEPOSIT") || kind.includes("FUNDING") || kind.includes("RECEIPT")) return "Deposit";
  return amount >= 0 ? "Deposit" : "Withdrawal";
}

function moveDetails(entry: ApiLedgerEntry, amount: number, others: string[], earnings?: string) {
  const kind = entry.kind.toUpperCase();
  const reference = entry.reference ?? "";
  if (kind.includes("TRADE") && earnings) return `${EARNINGS_NAME[earnings] ?? `${earnings} earnings`} → ${entry.asset}`;
  if (kind.includes("TRADE") && others[0]) return amount < 0 ? `${entry.asset} → ${others[0]}` : `${others[0]} → ${entry.asset}`;
  if (/withdraw/.test(reference)) return amount < 0 ? "Withdrawal" : "Withdrawal returned";
  if (kind.includes("ADJUST")) return amount >= 0 ? "Top-up by Ovashap" : "Pull back by Ovashap";
  if (/deposit|receipt|funding/i.test(reference) || kind.includes("DEPOSIT")) return "Deposit";
  return humanize(entry.kind);
}

function earningMoveType(entry: ApiLedgerEntry, amount: number): EarningMoveType {
  const kind = entry.kind.toUpperCase();
  if (kind.includes("TRADE")) return "Convert";
  if (kind.includes("WITHDRAW")) return "Withdrawal";
  return amount >= 0 ? "Earning" : "Withdrawal";
}

function useBalances() {
  return useQuery<ApiWalletBalances, APIError>({
    queryKey: ["wallets"],
    queryFn: () => fetcher<ApiWalletBalances>(WALLET_BALANCES_QUERY),
  });
}

function useLedger() {
  return useQuery<ApiLedgerEntry[], APIError>({
    queryKey: ["walletLedger"],
    queryFn: async () => {
      const data = await fetcher<{ walletLedgerEntries: { nodes: ApiLedgerEntry[] } }>(WALLET_LEDGER_QUERY, { first: 100 });
      return data.walletLedgerEntries.nodes;
    },
  });
}

export type WalletData = {
  wallets: Wallet[];
  enabled: WalletId[];
  earnings: { available: Record<EarningKey, number>; ledgers: Record<EarningKey, EarningMove[]> };
  routes: ApiRoute[];
  decimalsOf: (asset: string, network?: string) => number;
  loading: boolean;
  error: APIError | null;
};

export function useWalletData(): WalletData {
  const balances = useBalances();
  const ledger = useLedger();

  return useMemo(() => {
    const routes = balances.data?.walletRouteRules ?? [];
    const rows = balances.data?.walletLedgerBalances ?? [];
    const entries = [...(ledger.data ?? [])].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    const decimalsOf = (asset: string, network?: string) =>
      routes.find((r) => r.asset === asset && (!network || r.network === network))?.decimals ?? (isFiatAsset(asset) ? 2 : 8);
    const total = (asset: string, bucket: string) =>
      rows
        .filter((b) => b.asset === asset && b.bucket === bucket)
        .reduce((sum, b) => sum + unitsToNumber(b.units, decimalsOf(b.asset, b.network)), 0);
    const amountOf = (e: ApiLedgerEntry) => unitsToNumber(e.units, decimalsOf(e.asset, e.network));
    const byJournal = new Map<string, ApiLedgerEntry[]>();
    for (const e of entries) byJournal.set(e.journalId, [...(byJournal.get(e.journalId) ?? []), e]);
    const others: Siblings = (e) => [...new Set((byJournal.get(e.journalId) ?? []).map((o) => o.asset).filter((asset) => asset !== e.asset))];
    const earningsSide = (e: ApiLedgerEntry) =>
      (byJournal.get(e.journalId) ?? []).find((o) => o.id !== e.id && o.bucket.startsWith("EARNINGS"))?.asset;

    const wallets: Wallet[] = WALLET_IDS.map((id) => {
      const balance = total(id, BUCKETS.wallet);
      let after = balance;
      const movements: WalletMovement[] = entries
        .filter((e) => e.asset === id && e.bucket === BUCKETS.wallet)
        .map((e) => {
          const amount = amountOf(e);
          const network = e.network === "fiat" ? "" : ` · ${networkName(e.network)}`;
          const movement = {
            id: e.id,
            date: at(e.createdAt),
            on: new Date(e.createdAt),
            type: walletMoveType(e, amount, others(e), Boolean(earningsSide(e))),
            amount,
            balanceAfter: after,
            details: `${moveDetails(e, amount, others(e), earningsSide(e))}${network}`,
            reference: e.reference ?? e.journalId,
          };
          after -= amount;
          return movement;
        });
      return { id, fiat: isFiatAsset(id), balance, lastActivity: movements[0]?.date ?? "No activity yet", movements };
    });

    const earningLedger = (key: EarningKey): EarningMove[] => {
      const currency = EARNING_CURRENCY[key];
      let after = total(currency, BUCKETS.earnings);
      return entries
        .filter((e) => e.asset === currency && e.bucket === BUCKETS.earnings)
        .map((e) => {
          const amount = amountOf(e);
          const move = {
            id: e.id,
            on: new Date(e.createdAt),
            date: at(e.createdAt),
            type: earningMoveType(e, amount),
            amount,
            details: humanize(e.kind),
            balanceAfter: after,
            reference: e.reference ?? e.journalId,
          };
          after -= amount;
          return move;
        });
    };

    const enabled = WALLET_IDS.filter((id) => routes.some((r) => r.asset === id && (r.depositsEnabled || r.tradingEnabled || r.withdrawalsEnabled)));

    return {
      wallets,
      enabled,
      earnings: {
        available: { naira: total("NGN", BUCKETS.earnings), rand: total("ZAR", BUCKETS.earnings) },
        ledgers: { naira: earningLedger("naira"), rand: earningLedger("rand") },
      },
      routes,
      decimalsOf,
      loading: balances.isPending,
      error: balances.error ?? ledger.error,
    };
  }, [balances.data, balances.isPending, balances.error, ledger.data, ledger.error]);
}

export const useCryptoAddresses = () =>
  useQuery<CryptoAddress[], APIError>({
    queryKey: ["cryptoAddresses"],
    queryFn: async () => (await fetcher<{ cryptoWalletAddresses: CryptoAddress[] }>(CRYPTO_WALLET_ADDRESSES_QUERY)).cryptoWalletAddresses,
  });

export const useRequestDepositAddress = () => {
  const queryClient = useQueryClient();
  return useMutation<CryptoAddress, APIError, { asset: string; network: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ requestCryptoDepositAddress: CryptoAddress }>(REQUEST_CRYPTO_DEPOSIT_ADDRESS_MUTATION, { input })).requestCryptoDepositAddress,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["cryptoAddresses"] }),
  });
};

export const useFundingAccounts = () =>
  useQuery<FiatFundingAccount[], APIError>({
    queryKey: ["fundingAccounts"],
    queryFn: async () => (await fetcher<{ fiatFundingAccounts: FiatFundingAccount[] }>(FIAT_FUNDING_ACCOUNTS_QUERY)).fiatFundingAccounts,
  });

export const useRequestFundingAccount = () => {
  const queryClient = useQueryClient();
  return useMutation<FiatFundingAccount, APIError, string>({
    mutationFn: async (currency) =>
      (await fetcher<{ requestFiatFundingAccount: FiatFundingAccount }>(REQUEST_FIAT_FUNDING_ACCOUNT_MUTATION, { input: { currency } }))
        .requestFiatFundingAccount,
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["fundingAccounts"] }),
  });
};

export const useRecentBanks = (currency: string | null) =>
  useQuery<RecentBank[], APIError>({
    queryKey: ["recentBanks", currency],
    queryFn: async () => (await fetcher<{ recentFiatDestinations: RecentBank[] }>(RECENT_FIAT_DESTINATIONS_QUERY, { currency })).recentFiatDestinations,
    enabled: Boolean(currency),
  });

export const useRecentAddresses = (asset: string | null, network: string) =>
  useQuery<{ address: string; lastUsedAt: string }[], APIError>({
    queryKey: ["recentAddresses", asset, network],
    queryFn: async () =>
      (await fetcher<{ recentCryptoWithdrawalDestinations: { address: string; lastUsedAt: string }[] }>(RECENT_CRYPTO_DESTINATIONS_QUERY, { asset, network }))
        .recentCryptoWithdrawalDestinations,
    enabled: Boolean(asset && network),
  });

export const usePrepareCryptoWithdrawal = () =>
  useMutation<CryptoQuote, APIError, { asset: string; network: string; grossUnits: string; destination: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ prepareCryptoWithdrawal: CryptoQuote }>(PREPARE_CRYPTO_WITHDRAWAL_MUTATION, {
        input: { idempotencyKey: crypto.randomUUID(), ...input },
      })).prepareCryptoWithdrawal,
  });

export const usePrepareFiatWithdrawal = () =>
  useMutation<
    FiatQuote,
    APIError,
    {
      currency: string;
      source: MoneySource;
      grossMinorUnits: string;
      bankCode: string;
      accountNumber: string;
      accountType?: string;
      accountName?: string;
      beneficiaryConfirmed?: boolean;
    }
  >({
    mutationFn: async (input) =>
      (await fetcher<{ prepareFiatWithdrawal: FiatQuote }>(PREPARE_FIAT_WITHDRAWAL_MUTATION, {
        input: { idempotencyKey: crypto.randomUUID(), ...input },
      })).prepareFiatWithdrawal,
  });

export const usePrepareWalletTrade = () =>
  useMutation<TradeQuote, APIError, { source: MoneySource; fromAsset: string; toAsset: string; amount: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ prepareWalletTrade: TradeQuote }>(PREPARE_WALLET_TRADE_MUTATION, {
        input: { idempotencyKey: crypto.randomUUID(), ...input },
      })).prepareWalletTrade,
  });

const STEPS = {
  CRYPTO_WITHDRAWAL: { payload: CRYPTO_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY, field: "cryptoWithdrawalApprovalPayload", confirm: CONFIRM_CRYPTO_WITHDRAWAL_MUTATION },
  FIAT_WITHDRAWAL: { payload: FIAT_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY, field: "fiatWithdrawalApprovalPayload", confirm: CONFIRM_FIAT_WITHDRAWAL_MUTATION },
  WALLET_TRADE: { payload: WALLET_TRADE_APPROVAL_PAYLOAD_QUERY, field: "walletTradeApprovalPayload", confirm: CONFIRM_WALLET_TRADE_MUTATION },
} as const;

type MoneyAction = keyof typeof STEPS;

const approvalPayload = async (action: MoneyAction, quoteId: string) =>
  (await fetcher<Record<string, string>>(STEPS[action].payload, { quoteId }))[STEPS[action].field];

export const sendMoneyApprovalCode = async (action: MoneyAction, quoteId: string) =>
  sendApprovalCode(action, await approvalPayload(action, quoteId));

export const useApproveAndConfirm = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { action: MoneyAction; quoteId: string; code: string }>({
    mutationFn: async ({ action, quoteId, code }) => {
      const payload = await approvalPayload(action, quoteId);
      const step = STEPS[action];
      const token = await approvalToken(action, payload, code);
      await fetcher(step.confirm, { input: { quoteId, approvalToken: token } });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wallets"] });
      void queryClient.invalidateQueries({ queryKey: ["walletLedger"] });
      void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const quoteAmount = (asset: string, units: string, decimals: number) =>
  isFiatAsset(asset) ? formatFiat(units, asset) : formatCrypto(units, decimals, asset);
