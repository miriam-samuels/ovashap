"use client";

import { useQuery } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { ACTIVITY_TIMELINE_QUERY, ACTIVITY_TRANSACTION_QUERY, ACTIVITY_TRANSACTIONS_QUERY } from "./document";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import { formatCrypto, formatFiat } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";
import type { LedgerStatus, LedgerTransaction, TimelineEvent, TransactionDetail } from "@/types/transaction";

type ApiActivity = {
  key: string;
  id: string;
  domain: string;
  audience: string;
  merchantId: string | null;
  merchantName: string | null;
  customerId: string | null;
  customerName: string | null;
  customerEmail: string | null;
  financialStatus: string;
  internalStatus: string | null;
  isDisputed: boolean;
  chatId: string | null;
  chatStatus: string | null;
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
  simulated: boolean;
};

type ApiDetail = ApiActivity & {
  customerRate: string | null;
  address: string | null;
  transactionHash: string | null;
  bankName: string | null;
  accountMasked: string | null;
  accountName: string | null;
  bankReference: string | null;
  reference: string | null;
  confirmations: number | null;
  requiredConfirmations: number | null;
  reason: string | null;
};

type ApiTimelineEntry = { id: string; at: string; title: string; visibility: string; internalKind: string | null };

export type LedgerFilter = { merchantId?: string; customerId?: string };

const COINS: readonly string[] = ["USDT", "USDC", "BTC", "ETH"];
const SYMBOL = { NGN: "₦", ZAR: "R" } as const;
const FIATS: readonly string[] = ["NGN", "ZAR"];

function typeOf(a: ApiActivity): LedgerTransaction["type"] | null {
  switch (a.domain) {
    case "SALE":
      return "Sale";
    case "CRYPTO_DEPOSIT":
      return "Deposit";
    case "CRYPTO_WITHDRAWAL":
      return "Withdrawal";
    case "WALLET_TRADE":
      return a.toAsset && FIATS.includes(a.toAsset) ? "Sell" : "Swap";
    default:
      return null;
  }
}

const STATUS: Record<string, LedgerStatus> = {
  COMPLETED: "Completed",
  FAILED: "Failed",
  CANCELLED: "Failed",
  REVERSED: "Failed",
  REFUNDED: "Failed",
  UNRECOVERABLE: "Failed",
  CONFIRMING: "Confirming",
  BELOW_MINIMUM: "Unsupported",
  UNSUPPORTED: "Unsupported",
  RECOVERED: "Completed",
};

const statusOf = (a: ApiActivity): LedgerStatus => (a.isDisputed ? "Disputed" : (STATUS[a.financialStatus] ?? "Processing"));

const cryptoOf = (a: ApiActivity) => formatCrypto(a.amountUnits, a.decimals ?? 0, a.asset);

function paidToOf(a: ApiActivity, type: LedgerTransaction["type"]) {
  if (type === "Sale") return a.toAsset && a.toUnits ? formatFiat(a.toUnits, a.toAsset) : null;
  if (type === "Sell") return `${a.toAsset} sub-account`;
  if (type === "Swap") return `${a.toAsset} wallet`;
  if (type === "Withdrawal" && a.audience !== "CUSTOMER") return "External address";
  return null;
}

function toLedger(a: ApiActivity): LedgerTransaction | null {
  const type = typeOf(a);
  if (!type || !COINS.includes(a.asset)) return null;
  const ageDays = daysAgo(a.createdAt);
  const today = ageDays === 0;
  const customer = a.audience === "CUSTOMER";
  return {
    id: a.id,
    key: a.key,
    merchantId: a.merchantId ?? undefined,
    customerId: a.customerId,
    merchant: a.merchantName ?? "—",
    doneBy: customer ? (a.customerName ?? a.customerEmail ?? "Customer") : null,
    type,
    coin: a.asset as Coin,
    network: networkName(a.network),
    crypto: cryptoOf(a),
    paidTo: paidToOf(a, type),
    status: statusOf(a),
    time: today ? clockTime(a.createdAt) : relativeDay(a.createdAt),
    today,
    ageDays,
    source: customer ? "Customer" : "Merchant",
    currency: a.toAsset && FIATS.includes(a.toAsset) ? (a.toAsset as "NGN" | "ZAR") : null,
  };
}

const TITLES: Record<LedgerTransaction["type"], (tx: LedgerTransaction) => string> = {
  Sale: (tx) => `Sold ${tx.crypto} on ${tx.network}`,
  Deposit: (tx) => `Deposited ${tx.crypto} on ${tx.network}`,
  Withdrawal: (tx) => `Sent ${tx.crypto} on ${tx.network}`,
  Swap: (tx) => `Swapped ${tx.crypto} into ${tx.paidTo?.replace(/ wallet$/, "") ?? "another coin"}`,
  Sell: (tx) => `Sold ${tx.crypto} to Ovashap`,
};

const timelineOf = (entries: readonly ApiTimelineEntry[], status: LedgerStatus): TimelineEvent[] =>
  entries.map((entry, index) => {
    const last = index === entries.length - 1;
    const failed = last && (status === "Failed" || status === "Unsupported");
    return {
      title: entry.title,
      body: "",
      time: `${relativeDay(entry.at)}, ${clockTime(entry.at)}`,
      internal: entry.visibility === "INTERNAL",
      icon: failed ? "warn" : last && status === "Processing" ? "clock" : "ok",
      tone: failed ? "error" : "primary",
    };
  });

function toDetail(d: ApiDetail, timeline: readonly ApiTimelineEntry[]): TransactionDetail {
  const tx = toLedger(d)!;
  const fee = formatCrypto(d.feeUnits, d.decimals ?? 0, d.asset);
  const head: [string, string][] =
    tx.type === "Sale"
      ? [
          ["Payout currency", tx.currency ?? "—"],
          ["Customer rate", d.customerRate && tx.currency ? `${SYMBOL[tx.currency]}${d.customerRate}` : "—"],
        ]
      : tx.type === "Deposit" && d.requiredConfirmations
        ? [["Confirmations", `${d.confirmations ?? 0} of ${d.requiredConfirmations}`]]
        : [["Network fee", fee]];
  const rows = (pairs: readonly (readonly [string, string | null])[]) =>
    pairs.filter((pair): pair is readonly [string, string] => Boolean(pair[1]));
  const sections = [
    { title: "Amounts", rows: rows([["Crypto amount", tx.crypto], ["Network fee", tx.type === "Sale" ? null : fee], ["Paid to", tx.paidTo]]) },
    tx.type === "Sale"
      ? {
          title: "Payout",
          rows: rows([
            ["Bank", d.bankName],
            ["Account", d.accountMasked],
            ["Account name", d.accountName],
            ["Reference", d.bankReference ?? d.reference],
          ]),
        }
      : { title: "On chain", rows: rows([["Address", d.address], ["Transaction hash", d.transactionHash]]) },
    d.internalStatus ? { title: "Internal", rows: rows([["Internal status", d.internalStatus]]) } : null,
  ].filter((section): section is NonNullable<typeof section> => Boolean(section && section.rows.length));

  const callout =
    tx.status === "Unsupported"
      ? { tone: "error" as const, title: "Unsupported deposit", body: d.reason ?? "This deposit can’t be credited automatically." }
      : tx.status === "Failed" && d.reason
        ? { tone: "error" as const, title: "Failed", body: d.reason }
        : d.internalStatus?.includes("AWAITING_FUNDING")
          ? { tone: "warning" as const, title: "Waiting for funding", body: "The payout is waiting for platform liquidity. It isn’t failed." }
          : undefined;

  return {
    title: TITLES[tx.type](tx),
    amount: tx.type === "Sale" ? (tx.paidTo ?? tx.crypto) : tx.crypto,
    head,
    callout,
    sections,
    merchantRole: tx.source === "Merchant" ? "Merchant · own wallet" : undefined,
    timelineNote: d.simulated ? "Simulated. Including internal states the customer and merchant don’t see." : "Including internal states the customer and merchant don’t see.",
    timeline: timelineOf(timeline, tx.status),
    actions: [...(d.chatId ? (["chat"] as const) : []), ...(tx.status === "Unsupported" ? (["credit"] as const) : [])],
    chatId: d.chatId ?? undefined,
  };
}

export const useLedger = (filter: LedgerFilter = {}) =>
  useQuery<{ nodes: ApiActivity[]; totalCount: number }, APIError, LedgerTransaction[]>({
    queryKey: ["ledger", filter],
    queryFn: async () =>
      (
        await fetcher<{ activityTransactions: { nodes: ApiActivity[]; totalCount: number } }>(ACTIVITY_TRANSACTIONS_QUERY, {
          filter: { scope: filter.customerId ? "CUSTOMER" : "ALL", ...filter },
          first: 100,
        })
      ).activityTransactions,
    select: (page) => page.nodes.map(toLedger).filter((tx): tx is LedgerTransaction => tx !== null),
  });

export const useTransactionDetail = (key: string | undefined) =>
  useQuery<TransactionDetail, APIError>({
    queryKey: ["transaction", key],
    queryFn: async () => {
      const [detail, timeline] = await Promise.all([
        fetcher<{ activityTransaction: ApiDetail }>(ACTIVITY_TRANSACTION_QUERY, { key }),
        fetcher<{ activityTimeline: { nodes: ApiTimelineEntry[] } }>(ACTIVITY_TIMELINE_QUERY, { key }),
      ]);
      return toDetail(detail.activityTransaction, timeline.activityTimeline.nodes);
    },
    enabled: Boolean(key),
  });
