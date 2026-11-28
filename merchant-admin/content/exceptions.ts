import type { Coin } from "@/types/dashboard";

export const EXCEPTION_TABS = [
  { slug: "", label: "Unsupported deposits" },
  { slug: "awaiting-funding", label: "Awaiting funding" },
  { slug: "failed-payouts", label: "Failed payouts" },
  { slug: "failed-withdrawals", label: "Failed withdrawals" },
] as const;

export type ExceptionTabSlug = (typeof EXCEPTION_TABS)[number]["slug"];

export function isExceptionTab(slug: string): slug is ExceptionTabSlug {
  return EXCEPTION_TABS.some((tab) => tab.slug === slug);
}

type Owner = { id: string; merchant: string; by: string };

export type UnsupportedDeposit = Owner & {
  coin: Coin;
  network: string;
  amount: string;
  raised: string;
  target: "wallet" | "sub-account";
  hash: string;
  receiptId?: string;
  evidenceId?: string | null;
  canRecover?: boolean;
  canMarkUnrecoverable?: boolean;
};

export type AwaitingPayout = Owner & {
  currency: "NGN" | "ZAR";
  payout: string;
  waiting: string;
  canSettleManually?: boolean;
  payoutId?: string;
  source?: string;
};

export type FailedPayout = Owner & { currency: "NGN" | "ZAR"; sale: string; payout: string; response: string; result: string };

export type FailedWithdrawal = Owner & { coin: Coin; network: string; amount: string; error: string; result: string };

export const EXCEPTION_COPY = {
  unsupported: {
    title: "Wrong coin or network",
    body: "Credit a deposit to the customer’s wallet (or the merchant’s sub-account) if it can be recovered, or mark it unrecoverable. Both need a reason and the owner is notified.",
  },
  awaiting: {
    title: "Waiting for the provider balance",
    body: "These payouts go out automatically, oldest first, once the balance is topped up. Manual ZAR payouts wait for you to record the bank outcome. Customers see Processing.",
  },
  failedPayouts: {
    title: "View only",
    body: "The bank or provider rejected these payouts. Customer sales go back to the customer’s wallet; merchant withdrawals go back to their sub-account or earnings, in full.",
  },
  failedWithdrawals: {
    title: "View only",
    body: "These withdrawals couldn’t be broadcast. The amount and fee were already returned to the customer’s wallet.",
  },
} as const;

export const EXCEPTION_DATE_RANGE = "Last 30 days";
