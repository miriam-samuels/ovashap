"use client";

import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { ACTIVITY_TIMELINE_QUERY, ACTIVITY_TRANSACTION_QUERY, ACTIVITY_TRANSACTIONS_QUERY } from "./document";
import { dateAtTime, longDate, relativeDay } from "@/lib/dates";
import { formatCrypto, formatFiat, unitsToNumber } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";
import type { Fiat, MerchantTransaction, TxDetail, TxEvent, TxStatus, TxType } from "@/types/transaction";
import type { ActivityFilter, ApiActivity, ApiActivityDetail, ApiActivityPage, ApiTimelineEntry } from "@/types/transaction-api";

const TYPES: Record<string, TxType> = { SALE: "Sale", CRYPTO_DEPOSIT: "Deposit", CRYPTO_WITHDRAWAL: "Withdrawal" };

function statusOf(a: ApiActivity): TxStatus {
  return a.isDisputed ? "Disputed" : settledStatusOf(a);
}

function settledStatusOf(a: ApiActivity): TxStatus {
  switch (a.financialStatus) {
    case "COMPLETED":
      return a.domain === "CRYPTO_DEPOSIT" ? "Credited" : "Completed";
    case "FAILED":
    case "CANCELLED":
    case "REVERSED":
    case "REFUNDED":
      return "Failed";
    case "CONFIRMING":
      return "Confirming";
    default:
      return a.domain === "CRYPTO_DEPOSIT" ? "Confirming" : "Processing";
  }
}

const FIATS: readonly string[] = ["NGN", "ZAR"];
const fiatOf = (a: ApiActivity) => (a.toAsset && FIATS.includes(a.toAsset) ? (a.toAsset as Fiat) : null);
const cryptoOf = (a: ApiActivity) => formatCrypto(a.amountUnits, a.decimals ?? 0, a.asset);
const SYMBOL: Record<Fiat, string> = { NGN: "₦", ZAR: "R" };

function saleNumbers(a: ApiActivity): MerchantTransaction["sale"] {
  if (a.domain !== "SALE" || !a.earnedMarkupMinorUnits || !a.customerRate) return undefined;
  const amount = unitsToNumber(a.amountUnits, a.decimals ?? 0);
  const rate = Number(a.customerRate);
  const margin = unitsToNumber(a.earnedMarkupMinorUnits, 2);
  return amount > 0 ? { amount, rate, base: rate + margin / amount } : undefined;
}

function toTransaction(a: ApiActivity): MerchantTransaction {
  const type = TYPES[a.domain];
  const currency = fiatOf(a);
  const crypto = cryptoOf(a);
  const fiat = currency && a.toUnits ? formatFiat(a.toUnits, currency) : null;
  const network = networkName(a.network);
  const time = new Date(a.createdAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  return {
    id: a.id,
    key: a.key,
    customerId: a.customerId ?? "",
    customer: a.customerName ?? a.customerEmail ?? "—",
    customerEmail: a.customerEmail ?? undefined,
    type,
    coin: a.asset as Coin,
    network,
    crypto,
    fiat,
    rate: currency && a.customerRate
      ? `${SYMBOL[currency]}${Number(a.customerRate).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
      : null,
    currency,
    sale: saleNumbers(a),
    status: statusOf(a),
    settledStatus: settledStatusOf(a),
    date: relativeDay(a.createdAt),
    at: `${longDate(a.createdAt)}, ${time}`,
    on: new Date(a.createdAt),
    detail: {
      title: type === "Sale" ? `Sold ${crypto} on ${network}` : `${type} on ${network}`,
      amount: fiat ?? crypto,
      tiles: [],
      timeline: [],
    },
  };
}

const CHAT_STATUS: Record<string, NonNullable<TxDetail["chat"]>["status"]> = { OPEN: "Open", ESCALATED: "Escalated", RESOLVED: "Resolved" };

function toDetail(d: ApiActivityDetail, timeline: readonly ApiTimelineEntry[]): TxDetail {
  const tx = toTransaction(d);
  const currency = tx.currency;
  const fee = formatCrypto(d.feeUnits, d.decimals ?? 0, d.asset);
  const money = (minor: string | null) => (currency && minor ? formatFiat(minor, currency) : "—");

  const events: TxEvent[] = timeline.map((entry, index) => ({
    icon: index === timeline.length - 1 && tx.status === "Failed" ? "fail" : "ok",
    tone: index === timeline.length - 1 && tx.status === "Failed" ? "error" : "primary",
    title: entry.title,
    body: "",
    time: dateAtTime(entry.at),
    internal: entry.visibility === "INTERNAL",
  }));

  const onChain = [
    d.address ? { label: "Address", value: d.address, action: "copy" as const } : null,
    d.transactionHash ? { label: "Transaction hash", value: d.transactionHash, action: "copy" as const } : null,
    d.confirmations !== null && d.requiredConfirmations !== null
      ? { label: "Confirmations", value: `${d.confirmations} of ${d.requiredConfirmations}` }
      : null,
  ].filter((row) => row !== null);

  return {
    ...tx.detail,
    tiles:
      tx.type === "Sale"
        ? [
            ["Crypto sold", tx.crypto],
            ["Customer rate", tx.rate ?? "—"],
          ]
        : [
            ["Network", tx.network],
            ["Network fee", fee],
          ],
    margin:
      tx.type === "Sale"
        ? {
            label: "Your markup",
            amount: money(d.earnedMarkupMinorUnits ?? d.markupMinorUnits),
            rows: [
              ["Customer payout", tx.fiat ?? "—"],
              ["Base payout", money(d.baseMinorUnits)],
              ["Earned", d.earnedMarkupMinorUnits ? money(d.earnedMarkupMinorUnits) : "After the payout succeeds"],
            ],
          }
        : undefined,
    payout:
      tx.type === "Sale" && (d.bankName || d.accountMasked)
        ? {
            bank: d.bankName ?? "Bank",
            last4: (d.accountMasked ?? "").replace(/\D/g, "").slice(-4),
            holder: d.accountName ?? "",
            reference: d.bankReference ?? d.reference,
          }
        : undefined,
    onChain: tx.type === "Sale" ? undefined : onChain,
    chat: d.chatId
      ? { id: d.chatId, status: CHAT_STATUS[d.chatStatus ?? ""] ?? "Open", from: tx.customer, message: "Open the chat to read the conversation." }
      : undefined,
    timeline: events,
  };
}

export const useTransactions = (filter: ActivityFilter = {}, first = 100) => {
  return useQuery<ApiActivityPage, APIError, MerchantTransaction[]>({
    queryKey: ["transactions", filter, first],
    queryFn: async () => {
      const data = await fetcher<{ activityTransactions: ApiActivityPage }>(ACTIVITY_TRANSACTIONS_QUERY, {
        filter: { scope: "CUSTOMER", ...filter },
        first,
      });
      return data.activityTransactions;
    },
    select: (page) => page.nodes.filter((a) => a.domain in TYPES).map(toTransaction),
  });
};

export const useTransactionDetail = (key: string | undefined) => {
  return useQuery<TxDetail, APIError>({
    queryKey: ["transaction", key],
    queryFn: async () => {
      const [detail, timeline] = await Promise.all([
        fetcher<{ activityTransaction: ApiActivityDetail }>(ACTIVITY_TRANSACTION_QUERY, { key }),
        fetcher<{ activityTimeline: { nodes: ApiTimelineEntry[] } }>(ACTIVITY_TIMELINE_QUERY, { key }),
      ]);
      return toDetail(detail.activityTransaction, timeline.activityTimeline.nodes);
    },
    enabled: Boolean(key),
  });
};
