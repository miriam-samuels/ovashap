import type { Tone, Transaction, TransactionStatus } from "@/types/dashboard";

export type LedgerStatus = TransactionStatus | "Disputed";

export type LedgerTransaction = Omit<Transaction, "type" | "status"> & {
  type: Transaction["type"] | "Swap";
  status: LedgerStatus;
  time: string;
  today: boolean;
  ageDays: number;
  source: "Customer" | "Merchant";
  currency: "NGN" | "ZAR" | null;
  key?: string;
  merchantId?: string;
  customerId?: string | null;
};

export type TimelineIcon = "ok" | "send" | "clock" | "wallet" | "bell" | "warn" | "block" | "in" | "out" | "chat";

export type TimelineEvent = {
  title: string;
  body: string;
  time: string;
  internal?: boolean;
  icon: TimelineIcon;
  tone: Tone;
};

export type TransactionDetail = {
  title: string;
  amount: string;
  head: readonly (readonly [string, string])[];
  callout?: { tone: "warning" | "error"; title: string; body: string };
  sections: readonly { title: string; rows: readonly (readonly [string, string])[] }[];
  merchantRole?: string;
  timelineNote?: string;
  timeline: readonly TimelineEvent[];
  actions: readonly ("chat" | "credit")[];
  chatId?: string;
};
