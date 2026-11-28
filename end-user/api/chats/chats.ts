"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { sha256, uploadPrivate } from "@/api/private-files";
import {
  CHAT_MESSAGES_QUERY,
  MARK_CHAT_READ_MUTATION,
  OPEN_SUPPORT_CHAT_MUTATION,
  PREPARE_CHAT_ATTACHMENT_MUTATION,
  SEND_CHAT_MESSAGE_MUTATION,
  SUPPORT_CHATS_QUERY,
} from "./document";
import { type ChatMessage, MAX_FILE_BYTES } from "@/content/chats";
import { APIError } from "@/types/api";

const LIST_POLL_MS = 15_000;
const MESSAGES_POLL_MS = 10_000;

type ApiAttachment = { id: string; name: string; mime: string; size: number; status: string; downloadPath: string | null };
type ApiEntry = { id: string; kind: string; visibility: string; body: string; authorRole: string; authorName: string; createdAt: string; attachments: ApiAttachment[] };
export type ApiChat = {
  id: string;
  transactionKey: string;
  status: string;
  isDisputed: boolean;
  version: number;
  updatedAt: string;
  unreadCount: string;
  lastEntry: ApiEntry | null;
};

const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });

const ATTACHMENT_ONLY = "Shared an attachment.";

export function toMessage(entry: ApiEntry): ChatMessage {
  const file = entry.attachments[0];
  return {
    id: entry.id,
    from: entry.kind !== "MESSAGE" ? "system" : entry.authorRole === "CUSTOMER" ? "me" : "merchant",
    date: entry.createdAt.slice(0, 10),
    time: clock(entry.createdAt),
    text: file && entry.body === ATTACHMENT_ONLY ? undefined : entry.body || undefined,
    file: file ? { name: file.name, bytes: file.size, state: "sent", path: file.downloadPath ?? undefined } : undefined,
  };
}

export const useSupportChats = () =>
  useQuery<ApiChat[], APIError>({
    queryKey: ["chats"],
    queryFn: async () => (await fetcher<{ supportChats: { nodes: ApiChat[] } }>(SUPPORT_CHATS_QUERY, { first: 50 })).supportChats.nodes,
    refetchInterval: LIST_POLL_MS,
  });

export const useChatMessages = (chatId: string | undefined) =>
  useQuery<ApiEntry[], APIError, ChatMessage[]>({
    queryKey: ["chatMessages", chatId],
    queryFn: async () => (await fetcher<{ chatMessages: { nodes: ApiEntry[] } }>(CHAT_MESSAGES_QUERY, { chatId, first: 100, newest: true })).chatMessages.nodes,
    select: (entries) => [...entries].sort((a, b) => a.createdAt.localeCompare(b.createdAt)).map(toMessage),
    enabled: Boolean(chatId),
    refetchInterval: MESSAGES_POLL_MS,
  });

const FILE_TYPES: Record<string, string> = {
  pdf: "application/pdf",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  heic: "image/heic",
  mp4: "video/mp4",
  mov: "video/quicktime",
};

export const useSendChatMessage = () => {
  const queryClient = useQueryClient();
  return useMutation<string, APIError, { chatId?: string; transactionKey: string; text: string; file?: File }>({
    mutationFn: async ({ chatId: known, transactionKey, text, file }) => {
      const chatId = known ?? (await fetcher<{ openSupportChat: ApiChat }>(OPEN_SUPPORT_CHAT_MUTATION, { transactionKey })).openSupportChat.id;
      const attachmentIds: string[] = [];
      if (file) {
        const mime = file.type || FILE_TYPES[file.name.split(".").pop()?.toLowerCase() ?? ""];
        if (!Object.values(FILE_TYPES).includes(mime)) throw new APIError("Send a PDF, photo or video.");
        if (file.size < 1 || file.size > MAX_FILE_BYTES) throw new APIError("Too large. Max 25 MB.");
        const bytes = await file.arrayBuffer();
        const slot = await fetcher<{ prepareChatAttachment: { id: string; uploadPath: string } }>(PREPARE_CHAT_ATTACHMENT_MUTATION, {
          input: { chatId, name: file.name, mime, size: file.size, sha256: await sha256(bytes) },
        });
        await uploadPrivate(slot.prepareChatAttachment.uploadPath, bytes, mime);
        attachmentIds.push(slot.prepareChatAttachment.id);
      }
      await fetcher(SEND_CHAT_MESSAGE_MUTATION, { input: { chatId, idempotencyKey: crypto.randomUUID(), body: text, attachmentIds } });
      return chatId;
    },
    onSuccess: (chatId) => {
      void queryClient.invalidateQueries({ queryKey: ["chats"] });
      void queryClient.invalidateQueries({ queryKey: ["chatMessages", chatId] });
      void queryClient.invalidateQueries({ queryKey: ["activity"] });
    },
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
