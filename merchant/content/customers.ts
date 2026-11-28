import { inDateRange } from "@/lib/dates";
import { Coins, HandCoins, Receipt } from "@phosphor-icons/react/ssr";
import type { DashboardKpi } from "@/content/dashboard";
import { CUSTOMER_STATUSES, type Customer, type CustomerStatus, type CustomerTransaction } from "@/types/customer";
import type { Tone } from "@/types/dashboard";
import type { MerchantTransaction } from "@/types/transaction";
import type { FilterDef } from "@/types/filters";

export const CUSTOMER_STATUS_TONE: Record<CustomerStatus, Tone> = {
  Pending: "warning",
  Approved: "success",
  Rejected: "neutral",
  Suspended: "error",
};

export function signedUpText(customer: Customer) {
  if (customer.signedUpAgo) return `Signed up ${customer.signedUpAgo}`;
  return `Signed up ${customer.signedUpDaysAgo === 1 ? "yesterday" : customer.signedUp.replace(/^Today$/, "today")}`;
}

export const CUSTOMER_TABS = ["All", ...CUSTOMER_STATUSES] as const;
export type CustomerTab = (typeof CUSTOMER_TABS)[number];

export const tabSlug = (tab: CustomerTab) => (tab === "All" ? "" : tab.toLowerCase());
export const tabFromSlug = (slug?: string): CustomerTab =>
  CUSTOMER_TABS.find((tab) => tabSlug(tab) === (slug ?? "")) ?? "All";

export const SIGNED_UP_FILTER = {
  key: "signedUp",
  label: "Signed up",
  chipPrefix: "Signed up",
  options: [
    { value: "all", label: "Any time" },
    { value: "0", label: "Today" },
    { value: "7", label: "Last 7 days" },
    { value: "30", label: "Last 30 days" },
    { value: "90", label: "Last 90 days" },
  ],
} as const satisfies FilterDef;

export const CUSTOMER_DETAIL_TABS = [
  { slug: "", label: "Overview" },
  { slug: "transactions", label: "Transactions" },
  { slug: "chats", label: "Chats" },
] as const;

export function customerKpis(customer: Customer): readonly DashboardKpi[] {
  return [
    { id: "sold", label: "Crypto sold", value: customer.cryptoSold, icon: Coins, tone: "primary" },
    { id: "sales", label: "Number of sales", value: String(customer.sales), icon: Receipt, tone: "warning" },
    { id: "ngn", label: "Total NGN payout", value: customer.soldNgn, icon: Coins, tone: "primary", wide: true },
    { id: "zar", label: "Total ZAR payout", value: customer.soldZar, icon: HandCoins, tone: "secondary", wide: true },
  ];
}

export function customerTransactions(customer: Customer, all: readonly MerchantTransaction[], range: { start: Date; end: Date }): CustomerTransaction[] {
  return all
    .filter((tx) => tx.customerId === customer.id)
    .map((tx) => ({
      id: tx.id,
      type: tx.type,
      coin: tx.coin,
      network: tx.network,
      amount: tx.fiat ?? tx.crypto,
      crypto: tx.fiat ? tx.crypto : null,
      status: tx.status,
      date: tx.date,
      inRange: inDateRange(tx.on, range),
    }));
}

