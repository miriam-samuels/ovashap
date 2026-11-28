import type { Coin, Tone } from "@/types/dashboard";
import type { TxStatus, TxType } from "@/types/transaction";

export type ChatState = "Open" | "Escalated" | "Resolved";
export const CHAT_STATES: readonly ChatState[] = ["Open", "Escalated", "Resolved"];
export const CHAT_STATE_TONE: Record<ChatState, Tone> = { Open: "primary", Escalated: "warning", Resolved: "success" };

export type ChatAuthor = "Customer" | "You" | "Ovashap" | "Note" | "System";
export type ChatFile = { name: string; meta: string; path?: string };
export type ChatMessage = { from: ChatAuthor; time: string; text: string; file?: ChatFile };

export type SupportChat = {
  id: string;
  txId: string;
  version?: number;
  lastEntryId?: string;
  customerId: string;
  customer: string;
  email: string;
  tone: Tone;
  type: TxType;
  coin: Coin;
  network: string;
  amount: string;
  payout: string | null;
  state: ChatState;
  ago: string;
  unread: number;
  settledStatus: TxStatus;
  resolvedAt?: string;
  messages: readonly ChatMessage[];
};

export const chatTxStatus = (chat: Pick<SupportChat, "type" | "state" | "settledStatus">): TxStatus =>
  chat.state !== "Resolved" && chat.type === "Sale" ? "Disputed" : chat.settledStatus;

const AGO_LONG: Record<string, string> = { m: "min ago", h: "hr ago" };
export const agoLong = (ago: string) => {
  const match = /^(\d+)([mh])$/.exec(ago);
  return match ? `${match[1]} ${AGO_LONG[match[2]]}` : ago;
};

export const lastMessage = (chat: Pick<SupportChat, "messages">) => {
  const last = [...chat.messages].reverse().find((m) => m.from !== "Note");
  return last?.text || last?.file?.name || "";
};

export const CHAT_COPY = {
  empty: { title: "No chats yet", body: "When a customer opens a chat about a transaction, it shows up here." },
  escalate: {
    title: "Escalate to Ovashap",
    body: "Ovashap will join this chat. You can still reply to the customer.",
    noteHint: "Internal. Never shown to the customer.",
  },
} as const;

