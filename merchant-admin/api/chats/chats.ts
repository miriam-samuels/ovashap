"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { fetcher } from "@/api/graphql-client";
import { useLedger } from "@/api/transactions/transactions";
import {
  CHANGE_CHAT_STATUS_MUTATION,
  CHAT_MESSAGES_QUERY,
  MARK_CHAT_READ_MUTATION,
  SEND_CHAT_MESSAGE_MUTATION,
  SUPPORT_CHATS_QUERY,
} from "./document";
import type { ChatMessage, ChatState, SupportChat } from "@/content/support-chats";
import { agoShort, clockTime } from "@/lib/dates";
import type { APIError } from "@/types/api";
import type { LedgerTransaction } from "@/types/transaction";

const INBOX_POLL_MS = 15_000;
const MESSAGES_POLL_MS = 10_000;

type ApiEntry = {
  id: string;
  kind: string;
  visibility: string;
  body: string;
  authorRole: string;
  authorName: string;
  createdAt: string;
  attachments: { id: string; name: string; size: number; downloadPath: string | null }[];
};

type ApiChat = {
  id: string;
  transactionKey: string;
  merchantId: string;
  merchantName: string | null;
  customerId: string;
  customerName: string | null;
  customerEmail: string | null;
  status: string;
  isDisputed: boolean;
  version: number;
  updatedAt: string;
  unreadCount: string;
  lastEntry: ApiEntry | null;
};

const STATE: Record<string, ChatState> = { OPEN: "Open", ESCALATED: "Escalated", RESOLVED: "Resolved" };
const FROM: Record<string, "customer" | "merchant" | "admin"> = { CUSTOMER: "customer", MERCHANT: "merchant", ADMIN: "admin" };

const textOf = (entry: ApiEntry) => [entry.body, ...entry.attachments.map((file) => `📎 ${file.name}`)].filter(Boolean).join("\n");

export function toMessage(entry: ApiEntry): ChatMessage {
  const time = clockTime(entry.createdAt);
  const from = FROM[entry.authorRole];
  if (entry.visibility === "INTERNAL" || !from) return { from: "note", by: entry.authorName || "Ovashap", text: textOf(entry), time };
  return { from, text: textOf(entry), time };
}

function toChat(chat: ApiChat, tx: LedgerTransaction | undefined): SupportChat {
  return {
    id: chat.id,
    transactionKey: chat.transactionKey,
    transactionId: tx?.id,
    merchantId: chat.merchantId,
    customerId: chat.customerId,
    version: chat.version,
    lastEntryId: chat.lastEntry?.id,
    customer: chat.customerName ?? chat.customerEmail ?? "Customer",
    merchant: chat.merchantName ?? "Merchant",
    email: chat.customerEmail ?? "",
    coin: tx?.coin ?? "USDT",
    summary: tx ? `${tx.type} · ${tx.crypto}` : "Transaction",
    kind: tx ? `${tx.type} · ${tx.network}` : chat.transactionKey,
    amount: tx?.crypto ?? "—",
    payout: tx?.type === "Sale" ? tx.paidTo : null,
    status: tx?.status ?? (chat.isDisputed ? "Disputed" : "Processing"),
    last: chat.lastEntry ? textOf(chat.lastEntry) : "",
    ago: agoShort(chat.updatedAt),
    unread: Number(chat.unreadCount),
    state: STATE[chat.status] ?? "Open",
    messages: chat.lastEntry ? [toMessage(chat.lastEntry)] : [],
  };
}

export type ChatScope = { merchantId?: string; customerId?: string };

const useChatsQuery = (scope: ChatScope = {}) =>
  useQuery<ApiChat[], APIError>({
    queryKey: ["chats", scope],
    queryFn: async () => (await fetcher<{ supportChats: { nodes: ApiChat[] } }>(SUPPORT_CHATS_QUERY, { ...scope, first: 100 })).supportChats.nodes,
    refetchInterval: INBOX_POLL_MS,
  });

export const useSupportChats = (scope: ChatScope = {}) => {
  const query = useChatsQuery(scope);
  const ledger = useLedger(scope).data;
  const chats = useMemo(() => {
    const byKey = new Map((ledger ?? []).map((tx) => [tx.key, tx]));
    return (query.data ?? []).map((chat) => toChat(chat, byKey.get(chat.transactionKey)));
  }, [query.data, ledger]);
  return { chats, isPending: query.isPending, error: query.error };
};

export const useEscalatedChats = () => (useChatsQuery().data ?? []).filter((chat) => chat.status === "ESCALATED").length;

export const useChatMessages = (chatId: string | undefined) =>
  useQuery<ApiEntry[], APIError, ChatMessage[]>({
    queryKey: ["chatMessages", chatId],
    queryFn: async () => (await fetcher<{ chatMessages: { nodes: ApiEntry[] } }>(CHAT_MESSAGES_QUERY, { chatId, first: 100, newest: true })).chatMessages.nodes,
    select: (entries) => [...entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(toMessage),
    enabled: Boolean(chatId),
    refetchInterval: MESSAGES_POLL_MS,
  });

const refresh = (queryClient: ReturnType<typeof useQueryClient>, chatId: string) => {
  void queryClient.invalidateQueries({ queryKey: ["chats"] });
  void queryClient.invalidateQueries({ queryKey: ["chatMessages", chatId] });
};

export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { chatId: string; text: string; internal: boolean }>({
    mutationFn: async ({ chatId, text, internal }) => {
      await fetcher(SEND_CHAT_MESSAGE_MUTATION, {
        input: { chatId, idempotencyKey: crypto.randomUUID(), body: text, visibility: internal ? "INTERNAL" : "PUBLIC" },
      });
    },
    onSuccess: (_, { chatId }) => refresh(queryClient, chatId),
  });
};

export const useChangeChatStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { chat: SupportChat; action: "HAND_BACK" | "RESOLVE"; note?: string }>({
    mutationFn: async ({ chat, action, note }) => {
      await fetcher(CHANGE_CHAT_STATUS_MUTATION, {
        input: { chatId: chat.id, idempotencyKey: crypto.randomUUID(), expectedVersion: chat.version, action, note },
      });
    },
    onSuccess: (_, { chat }) => refresh(queryClient, chat.id),
  });
};

export const useMarkChatRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { chatId: string; throughEntryId: string }>({
    mutationFn: async (variables) => {
      await fetcher(MARK_CHAT_READ_MUTATION, variables);
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["chats"] }),
  });
};
