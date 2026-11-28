"use client";

import { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { toMessage, useMarkChatRead, useSendChatMessage, useSupportChats } from "@/api/chats/chats";
import { useActivityList } from "@/api/wallet/wallet";
import type { Chat, ChatMessage } from "@/content/chats";

type Store = {
  chats: readonly Chat[];
  pendingFor: (id: string) => readonly ChatMessage[];
  send: (id: string, text: string) => void;
  attach: (id: string, file: File) => void;
  remove: (id: string, messageId: string) => void;
  markRead: (id: string) => void;
};

type Pending = ChatMessage & { chat: string };

const ChatContext = createContext<Store | null>(null);

const STATUS: Record<string, Chat["status"]> = { RESOLVED: "Resolved" };

const now = () => {
  const date = new Date();
  return { date: date.toISOString().slice(0, 10), time: date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) };
};

export function ChatProvider({ children }: { children: React.ReactNode }) {
  const list = useSupportChats().data;
  const activity = useActivityList().data;
  const sendMessage = useSendChatMessage();
  const markChatRead = useMarkChatRead();
  const [pending, setPending] = useState<readonly Pending[]>([]);
  const nextId = useRef(0);

  const chats = useMemo<Chat[]>(() => {
    const idOf = new Map((activity ?? []).map((item) => [item.key, item.id]));
    return (list ?? []).map((chat) => ({
      id: idOf.get(chat.transactionKey) ?? chat.transactionKey,
      chatId: chat.id,
      lastEntryId: chat.lastEntry?.id,
      status: STATUS[chat.status] ?? "Open",
      unread: Number(chat.unreadCount),
      messages: chat.lastEntry ? [toMessage(chat.lastEntry)] : [],
    }));
  }, [list, activity]);

  const { mutate } = sendMessage;
  const post = useCallback(
    (id: string, content: Pick<ChatMessage, "text" | "file">, file?: File) => {
      const messageId = `pending-${++nextId.current}`;
      setPending((current) => [...current, { ...content, ...now(), id: messageId, from: "me", chat: id }]);
      const transactionKey = activity?.find((item) => item.id === id)?.key ?? id;
      mutate(
        { chatId: chats.find((chat) => chat.id === id)?.chatId, transactionKey, text: content.text ?? "", file },
        {
          onSuccess: () => setPending((current) => current.filter((message) => message.id !== messageId)),
          onError: (error) =>
            setPending((current) =>
              current.map((message) =>
                message.id !== messageId
                  ? message
                  : message.file
                    ? { ...message, file: { ...message.file, state: "error", error: error.message } }
                    : { ...message, failed: error.message },
              ),
            ),
        },
      );
    },
    [activity, chats, mutate],
  );

  const send = useCallback((id: string, text: string) => post(id, { text }), [post]);
  const attach = useCallback(
    (id: string, file: File) => post(id, { file: { name: file.name, bytes: file.size, state: "uploading", progress: 0.5 } }, file),
    [post],
  );
  const remove = useCallback((_id: string, messageId: string) => setPending((current) => current.filter((message) => message.id !== messageId)), []);
  const pendingFor = useCallback((id: string) => pending.filter((message) => message.chat === id), [pending]);

  const { mutate: read } = markChatRead;
  const markRead = useCallback(
    (id: string) => {
      const chat = chats.find((entry) => entry.id === id);
      if (chat?.unread && chat.lastEntryId) read({ chatId: chat.chatId, throughEntryId: chat.lastEntryId });
    },
    [chats, read],
  );

  const value = useMemo(() => ({ chats, pendingFor, send, attach, remove, markRead }), [chats, pendingFor, send, attach, remove, markRead]);
  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChats() {
  const store = useContext(ChatContext);
  if (!store) throw new Error("Chat components need <ChatProvider> (app/(app)/layout.tsx).");
  return store;
}
