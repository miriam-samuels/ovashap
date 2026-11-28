"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalToken } from "@/api/approvals";
import { fetcher } from "@/api/graphql-client";
import { useLedger } from "@/api/transactions/transactions";
import {
  CREDIT_RECOVERED_CRYPTO_RECEIPT_MUTATION,
  CRYPTO_DEPOSIT_OPERATIONS_QUERY,
  MARK_CRYPTO_RECEIPT_UNRECOVERABLE_MUTATION,
  PAYOUT_OPERATIONS_QUERY,
  PREVIEW_CRYPTO_RECOVERY_QUERY,
  SETTLE_MANUAL_FIAT_WITHDRAWAL_MUTATION,
  SETTLE_MANUAL_SALE_PAYOUT_MUTATION,
} from "./document";
import type { AwaitingPayout, FailedPayout, FailedWithdrawal, UnsupportedDeposit } from "@/content/exceptions";
import { agoShort, clockTime, relativeDay } from "@/lib/dates";
import { formatFiat, unitsToDecimal } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";

type ApiDeposit = {
  receipt: { id: string; asset: string; network: string; transactionHash: string; amountUnits: string; status: string; createdAt: string };
  audience: string;
  merchantName: string;
  ownerName: string;
  decimals: number | null;
  evidenceId: string | null;
  canRecover: boolean;
  canMarkUnrecoverable: boolean;
};

type ApiPayout = {
  key: string;
  id: string;
  source: string;
  status: string;
  merchantName: string | null;
  subjectName: string | null;
  currency: "NGN" | "ZAR";
  netMinorUnits: string;
  createdAt: string;
  failureReason: string | null;
  canSettleManually: boolean;
};

const shortHash = (hash: string) => (hash.length > 12 ? `${hash.slice(0, 6)}…${hash.slice(-4)}` : hash);
const merchantMove = (source: string) => source !== "CUSTOMER";

export const useUnsupportedDeposits = () =>
  useQuery<ApiDeposit[], APIError, UnsupportedDeposit[]>({
    queryKey: ["exceptions", "deposits"],
    queryFn: async () =>
      (await fetcher<{ cryptoDepositOperations: { nodes: ApiDeposit[] } }>(CRYPTO_DEPOSIT_OPERATIONS_QUERY, { filter: { status: "UNSUPPORTED" }, first: 100 }))
        .cryptoDepositOperations.nodes,
    select: (rows) =>
      rows.map((d) => ({
        id: d.receipt.id.slice(0, 8).toUpperCase(),
        receiptId: d.receipt.id,
        merchant: d.merchantName,
        by: d.audience === "CUSTOMER" ? d.ownerName : "Merchant",
        coin: d.receipt.asset as Coin,
        network: networkName(d.receipt.network),
        amount: `${unitsToDecimal(d.receipt.amountUnits, d.decimals ?? 0)} ${d.receipt.asset}`,
        raised: `${relativeDay(d.receipt.createdAt)}, ${clockTime(d.receipt.createdAt)}`,
        target: d.audience === "CUSTOMER" ? "wallet" : "sub-account",
        hash: shortHash(d.receipt.transactionHash),
        evidenceId: d.evidenceId,
        canRecover: d.canRecover,
        canMarkUnrecoverable: d.canMarkUnrecoverable,
      })),
  });

const usePayouts = (status: string) =>
  useQuery<ApiPayout[], APIError>({
    queryKey: ["exceptions", "payouts", status],
    queryFn: async () =>
      (await fetcher<{ payoutOperations: { nodes: ApiPayout[] } }>(PAYOUT_OPERATIONS_QUERY, { filter: { status }, first: 100 })).payoutOperations.nodes,
  });

export function useAwaitingPayouts(): AwaitingPayout[] {
  const waiting = usePayouts("AWAITING_FUNDING").data ?? [];
  const manual = usePayouts("MANUAL_PENDING").data ?? [];
  return [...manual, ...waiting].map((p) => ({
    id: p.id.slice(0, 8).toUpperCase(),
    key: p.key,
    payoutId: p.id,
    merchant: p.merchantName ?? "—",
    by: merchantMove(p.source) ? "Merchant" : (p.subjectName ?? "Customer"),
    currency: p.currency,
    payout: formatFiat(p.netMinorUnits, p.currency),
    waiting: p.canSettleManually ? "Manual payout · record the outcome" : `Waiting ${agoShort(p.createdAt)}`,
    canSettleManually: p.canSettleManually,
    source: p.source,
  }));
}

export function useFailedPayouts(): FailedPayout[] {
  return (usePayouts("FAILED").data ?? []).map((p) => ({
    id: p.id.slice(0, 8).toUpperCase(),
    merchant: p.merchantName ?? "—",
    by: merchantMove(p.source) ? "Merchant" : (p.subjectName ?? "Customer"),
    currency: p.currency,
    sale: merchantMove(p.source) ? `${p.source === "EARNINGS" ? "Earnings" : "Sub-account"} · Withdrawal` : "Customer sale",
    payout: formatFiat(p.netMinorUnits, p.currency),
    response: p.failureReason ?? "—",
    result: merchantMove(p.source) ? "Returned to the merchant" : "Returned to wallet",
  }));
}

export function useFailedWithdrawals(): FailedWithdrawal[] {
  return (useLedger().data ?? [])
    .filter((tx) => tx.type === "Withdrawal" && tx.status === "Failed")
    .map((tx) => ({
      id: tx.id,
      merchant: tx.merchant,
      by: tx.doneBy ?? "Merchant",
      coin: tx.coin,
      network: tx.network,
      amount: tx.crypto,
      error: "Not broadcast",
      result: tx.doneBy ? "Returned to wallet" : "Returned to sub-account",
    }));
}

const useExceptionChange = <T,>(mutationFn: (input: T) => Promise<unknown>) => {
  const queryClient = useQueryClient();
  return useMutation<unknown, APIError, T>({
    mutationFn,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["exceptions"] });
      void queryClient.invalidateQueries({ queryKey: ["ledger"] });
    },
  });
};

export const useRecoverDeposit = () =>
  useExceptionChange<{ deposit: UnsupportedDeposit; reason: string; code: string }>(async ({ deposit, reason, code }) => {
    if (!deposit.evidenceId) throw new Error("This deposit has no verified recovery evidence yet.");
    const idempotencyKey = crypto.randomUUID();
    const preview = (
      await fetcher<{ previewCryptoRecovery: { alreadyRecorded: boolean; approvalPayload: string } }>(PREVIEW_CRYPTO_RECOVERY_QUERY, {
        input: { idempotencyKey, evidenceId: deposit.evidenceId, reason },
      })
    ).previewCryptoRecovery;
    const token = await approvalToken("CRYPTO_RECOVERY", preview.approvalPayload, code);
    await fetcher(CREDIT_RECOVERED_CRYPTO_RECEIPT_MUTATION, { input: { idempotencyKey, evidenceId: deposit.evidenceId, reason, approvalToken: token } });
  });

export const useMarkUnrecoverable = () =>
  useExceptionChange<{ deposit: UnsupportedDeposit; reason: string; evidenceReference: string }>(({ deposit, reason, evidenceReference }) =>
    fetcher(MARK_CRYPTO_RECEIPT_UNRECOVERABLE_MUTATION, { input: { id: deposit.receiptId, reason, evidenceReference } }),
  );

export const useSettleManually = () =>
  useExceptionChange<{ payout: AwaitingPayout & { payoutId?: string }; outcome: "PAID" | "FAILED"; evidenceReference: string; reason: string; code: string }>(
    async ({ payout, outcome, evidenceReference, reason, code }) => {
      const sale = payout.source === "CUSTOMER";
      const input = { [sale ? "saleId" : "withdrawalId"]: payout.payoutId, outcome, evidenceReference, reason };
      const token = await approvalToken(sale ? "MANUAL_SALE_PAYOUT" : "MANUAL_FIAT_WITHDRAWAL", JSON.stringify(input), code);
      await fetcher(sale ? SETTLE_MANUAL_SALE_PAYOUT_MUTATION : SETTLE_MANUAL_FIAT_WITHDRAWAL_MUTATION, { input: { ...input, approvalToken: token } });
    },
  );
