"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalToken } from "@/api/approvals";
import { fetcher } from "@/api/graphql-client";
import { MERCHANT_ACCOUNT_QUERY } from "@/api/merchants/document";
import { type MerchantAccount, useMerchants } from "@/api/merchants/merchants";
import {
  CONFIRM_WALLET_ADJUSTMENT_MUTATION,
  PREPARE_WALLET_ADJUSTMENT_MUTATION,
  WALLET_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY,
  FIAT_FUNDING_ACCOUNTS_QUERY,
  WALLET_ADJUSTMENTS_QUERY,
} from "./document";
import type { MerchantBalances, Movement, MoveType } from "@/content/sub-accounts";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import { unitsToDecimal, unitsToNumber } from "@/lib/money";
import type { APIError } from "@/types/api";
import type { WalletId } from "@/types/dashboard";

const WALLETS: readonly string[] = ["NGN", "ZAR", "USDT", "USDC", "BTC", "ETH"];
const TYPE: Record<MoveType, string> = { "Top-up": "TOP_UP", "Pull back": "PULL_BACK" };

type ApiAdjustment = {
  id: string;
  quote: { id: string; merchantId: string; type: string; asset: string; amountUnits: string; decimals: number; reason: string; reference: string | null };
  balanceAfterUnits: string;
  createdAt: string;
};

export function walletBalances(account: MerchantAccount): MerchantBalances["balances"] {
  const balances: MerchantBalances["balances"] = {};
  for (const b of account.balances) {
    if (b.bucket !== "AVAILABLE" || !WALLETS.includes(b.asset)) continue;
    const id = b.asset as WalletId;
    balances[id] = (balances[id] ?? 0) + unitsToNumber(b.units, b.decimals);
  }
  return balances;
}

export function useMerchantBalances() {
  const merchants = (useMerchants().data?.merchants ?? []).filter((m) => m.status === "Active");
  const accounts = useQueries({
    queries: merchants.map((m) => ({
      queryKey: ["merchant", m.id],
      queryFn: async () => (await fetcher<{ merchantAccount: MerchantAccount }>(MERCHANT_ACCOUNT_QUERY, { id: m.id })).merchantAccount,
    })),
  });
  const adjustments = useQuery<ApiAdjustment[], APIError>({
    queryKey: ["walletAdjustments", "all"],
    queryFn: async () => (await fetcher<{ walletAdjustments: ApiAdjustment[] }>(WALLET_ADJUSTMENTS_QUERY, { first: 100 })).walletAdjustments,
  }).data ?? [];
  const latest = new Map<string, string>();
  for (const a of adjustments) {
    const at = latest.get(a.quote.merchantId);
    if (!at || a.createdAt > at) latest.set(a.quote.merchantId, a.createdAt);
  }
  const rows: MerchantBalances[] = merchants.map((m, i) => {
    const account = accounts[i]?.data;
    const at = latest.get(m.id);
    return {
      merchantId: m.id,
      merchant: m.name,
      balances: account ? walletBalances(account) : {},
      lastMovement: at ? `${relativeDay(at)}, ${clockTime(at)}` : "—",
    };
  });
  return rows;
}

export function useMovements(merchantId?: string) {
  const names = new Map((useMerchants().data?.merchants ?? []).map((m) => [m.id, m.name]));
  const query = useQuery<ApiAdjustment[], APIError>({
    queryKey: ["walletAdjustments", merchantId ?? "all"],
    queryFn: async () => (await fetcher<{ walletAdjustments: ApiAdjustment[] }>(WALLET_ADJUSTMENTS_QUERY, { merchantId, first: 100 })).walletAdjustments,
  });
  const movements: Movement[] = (query.data ?? []).map((a) => {
    const q = a.quote;
    const credit = q.type === "TOP_UP";
    const fiat = q.asset === "NGN" || q.asset === "ZAR";
    const symbol = { NGN: "₦", ZAR: "R" }[q.asset] ?? "";
    const amount = unitsToDecimal(q.amountUnits, q.decimals, fiat ? 2 : 8);
    return {
      id: a.id,
      date: `${relativeDay(a.createdAt)}, ${clockTime(a.createdAt)}`,
      merchant: names.get(q.merchantId) ?? "Merchant",
      wallet: q.asset as WalletId,
      type: credit ? "Top-up" : "Pull back",
      by: "Admin",
      amount: `${credit ? "+" : "−"}${symbol}${amount}`,
      credit,
      balanceAfter: `${symbol}${unitsToDecimal(a.balanceAfterUnits, q.decimals, fiat ? 2 : 8)}`,
      reason: q.reason,
      reference: q.reference,
      inRange: daysAgo(a.createdAt) <= 30,
    };
  });
  return { movements, isPending: query.isPending };
}

export type FundingAccount = {
  id: string;
  currency: string;
  status: string;
  bankName: string;
  accountNumber: string;
  accountName: string;
  branchCode: string | null;
  simulated: boolean;
};

export const useFundingAccounts = (merchantId: string) =>
  useQuery<FundingAccount[], APIError>({
    queryKey: ["fundingAccounts", merchantId],
    queryFn: async () => (await fetcher<{ fiatFundingAccounts: FundingAccount[] }>(FIAT_FUNDING_ACCOUNTS_QUERY, { merchantId })).fiatFundingAccounts,
  });

export const useMoveMoney = () => {
  const queryClient = useQueryClient();
  return useMutation<
    void,
    APIError,
    { merchantId: string; wallet: WalletId; type: MoveType; amount: string; reason: string; reference?: string; code: string }
  >({
    mutationFn: async ({ merchantId, wallet, type, amount, reason, reference, code }) => {
      const quote = (
        await fetcher<{ prepareWalletAdjustment: { id: string } }>(PREPARE_WALLET_ADJUSTMENT_MUTATION, {
          input: { idempotencyKey: crypto.randomUUID(), merchantId, type: TYPE[type], asset: wallet, amount: amount.replace(/,/g, ""), reason, reference: reference || null },
        })
      ).prepareWalletAdjustment;
      const payload = (await fetcher<{ walletAdjustmentApprovalPayload: string }>(WALLET_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY, { quoteId: quote.id }))
        .walletAdjustmentApprovalPayload;
      const token = await approvalToken("WALLET_ADJUSTMENT", payload, code);
      await fetcher(CONFIRM_WALLET_ADJUSTMENT_MUTATION, { input: { quoteId: quote.id, approvalToken: token } });
    },
    onSuccess: (_, { merchantId }) => {
      void queryClient.invalidateQueries({ queryKey: ["merchant", merchantId] });
      void queryClient.invalidateQueries({ queryKey: ["walletAdjustments"] });
    },
  });
};
