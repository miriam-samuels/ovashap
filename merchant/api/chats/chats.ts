"use client";

import { formatBytes } from "@/lib/bytes";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo } from "react";
import { toneFor } from "@/api/customers/customers";
import { fetcher } from "@/api/graphql-client";
import { sha256, uploadPrivate } from "@/api/private-files";
import { useTransactions } from "@/api/transactions/transactions";
import {
  CHANGE_CHAT_STATUS_MUTATION,
  CHAT_MESSAGES_QUERY,
  MARK_CHAT_READ_MUTATION,
  PREPARE_CHAT_ATTACHMENT_MUTATION,
  SEND_CHAT_MESSAGE_MUTATION,
  SUPPORT_CHATS_QUERY,
} from "./document";
import type { ChatAuthor, ChatMessage, ChatState, SupportChat } from "@/content/chats";
import { agoShort, clockTime } from "@/lib/dates";
import { APIError } from "@/types/api";
import type { ApiChatEntry, ApiSupportChat } from "@/types/chat-api";
import type { MerchantTransaction } from "@/types/transaction";

const INBOX_POLL_MS = 15_000;
const MESSAGES_POLL_MS = 10_000;

const STATE: Record<string, ChatState> = { OPEN: "Open", ESCALATED: "Escalated", RESOLVED: "Resolved" };

function author(entry: ApiChatEntry): ChatAuthor {
  if (entry.kind && entry.kind !== "MESSAGE") return "System";
  if (entry.visibility === "INTERNAL") return "Note";
  if (entry.authorRole === "CUSTOMER") return "Customer";
  if (entry.authorRole === "MERCHANT") return "You";
  return "Ovashap";
}

function toMessage(entry: ApiChatEntry): ChatMessage {
  const file = entry.attachments[0];
  return {
    from: author(entry),
    time: clockTime(entry.createdAt),
    text: file && entry.body === "Shared an attachment." ? "" : entry.body,
    file: file
      ? {
          name: file.name,
          meta: `${(file.name.split(".").pop() ?? "file").toUpperCase()} · ${formatBytes(file.size)}`,
          path: file.downloadPath ?? undefined,
        }
      : undefined,
  };
}

function toChat(chat: ApiSupportChat, tx: MerchantTransaction | undefined): SupportChat {
  return {
    id: chat.id,
    txId: tx?.id ?? chat.transactionKey,
    version: chat.version,
    lastEntryId: chat.lastEntry?.id,
    customerId: chat.customerId,
    customer: chat.customerName ?? chat.customerEmail ?? "Customer",
    email: chat.customerEmail ?? "",
    tone: toneFor(chat.customerId),
    type: tx?.type ?? "Sale",
    coin: tx?.coin ?? "USDT",
    network: tx?.network ?? "",
    amount: tx?.crypto ?? "",
    payout: tx?.fiat ?? null,
    state: STATE[chat.status] ?? "Open",
    ago: agoShort(chat.updatedAt),
    unread: Number(chat.unreadCount),
    settledStatus: tx?.settledStatus ?? (tx && tx.status !== "Disputed" ? tx.status : "Processing"),
    resolvedAt: chat.status === "RESOLVED" ? clockTime(chat.updatedAt) : undefined,
    messages: chat.lastEntry ? [toMessage(chat.lastEntry)] : [],
  };
}

const useChatsQuery = (customerId?: string) =>
  useQuery<ApiSupportChat[], APIError>({
    queryKey: ["chats", customerId ?? "all"],
    queryFn: async () => {
      const data = await fetcher<{ supportChats: { nodes: ApiSupportChat[] } }>(SUPPORT_CHATS_QUERY, { customerId, first: 50 });
      return data.supportChats.nodes;
    },
    refetchInterval: INBOX_POLL_MS,
  });

export const useSupportChats = (customerId?: string) => {
  const chats = useChatsQuery(customerId);
  const transactions = useTransactions(customerId ? { customerId } : {}).data;

  const data = useMemo(() => {
    const byKey = new Map((transactions ?? []).map((t) => [t.key, t]));
    return (chats.data ?? []).map((chat) => toChat(chat, byKey.get(chat.transactionKey)));
  }, [chats.data, transactions]);

  return { chats: data, isPending: chats.isPending, error: chats.error };
};

export const useUnreadChatCount = () =>
  (useChatsQuery().data ?? []).reduce((sum, chat) => sum + Number(chat.unreadCount), 0);

export const useChatMessages = (chatId: string | undefined) => {
  return useQuery<ApiChatEntry[], APIError, ChatMessage[]>({
    queryKey: ["chatMessages", chatId],
    queryFn: async () => {
      const data = await fetcher<{ chatMessages: { nodes: ApiChatEntry[] } }>(CHAT_MESSAGES_QUERY, { chatId, first: 100, newest: true });
      return data.chatMessages.nodes;
    },
    select: (entries) =>
      [...entries].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()).map(toMessage),
    enabled: Boolean(chatId),
    refetchInterval: MESSAGES_POLL_MS,
  });
};

const refresh = (queryClient: ReturnType<typeof useQueryClient>, chatId: string) => {
  void queryClient.invalidateQueries({ queryKey: ["chats"] });
  void queryClient.invalidateQueries({ queryKey: ["chatMessages", chatId] });
  void queryClient.invalidateQueries({ queryKey: ["transactions"] });
};

const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  heic: "image/heic",
  mp4: "video/mp4",
  mov: "video/quicktime",
};
const MAX_FILE_BYTES = 25 * 1024 * 1024;

export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { chatId: string; text: string; file?: File }>({
    mutationFn: async ({ chatId, text, file }) => {
      const attachmentIds: string[] = [];
      if (file) {
        const mime = file.type || FILE_TYPES[file.name.split(".").pop()?.toLowerCase() ?? ""];
        if (!Object.values(FILE_TYPES).includes(mime) || file.size < 1 || file.size > MAX_FILE_BYTES) {
          throw new APIError("Send a PDF, image or video up to 25 MB.");
        }
        const bytes = await file.arrayBuffer();
        const slot = await fetcher<{ prepareChatAttachment: { id: string; uploadPath: string } }>(PREPARE_CHAT_ATTACHMENT_MUTATION, {
          input: { chatId, name: file.name, mime, size: file.size, sha256: await sha256(bytes) },
        });
        await uploadPrivate(slot.prepareChatAttachment.uploadPath, bytes, mime);
        attachmentIds.push(slot.prepareChatAttachment.id);
      }
      await fetcher(SEND_CHAT_MESSAGE_MUTATION, {
        input: { chatId, idempotencyKey: crypto.randomUUID(), body: text, attachmentIds },
      });
    },
    onSuccess: (_, { chatId }) => refresh(queryClient, chatId),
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

export const useChangeChatStatus = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { chatId: string; version: number; action: "ESCALATE" | "RESOLVE" | "REOPEN"; note?: string }>({
    mutationFn: async ({ chatId, version, action, note }) => {
      await fetcher(CHANGE_CHAT_STATUS_MUTATION, {
        input: { chatId, idempotencyKey: crypto.randomUUID(), expectedVersion: version, action, note },
      });
    },
    onSuccess: (_, { chatId }) => refresh(queryClient, chatId),
  });
};
