import type { LedgerTransaction } from "@/types/transaction";
import type { Coin } from "@/types/dashboard";

export const CHAT_STATES = ["Escalated", "Open", "Resolved"] as const;
export type ChatState = (typeof CHAT_STATES)[number];

export type ChatMessage =
  | { from: "customer" | "merchant" | "admin"; text: string; time: string }
  | { from: "note"; by: string; text: string; time: string };

export type SupportChat = {
  id: string;
  transactionKey?: string;
  transactionId?: string;
  merchantId?: string;
  customerId?: string;
  version?: number;
  lastEntryId?: string;
  customer: string;
  merchant: string;
  email: string;
  coin: Coin;
  summary: string;
  kind: string;
  amount: string;
  payout: string | null;
  status: LedgerTransaction["status"];
  last: string;
  ago: string;
  unread: number;
  state: ChatState;
  messages: readonly ChatMessage[];
};

export const COUNTED_STATES: ReadonlySet<ChatState> = new Set(["Escalated", "Open"]);
