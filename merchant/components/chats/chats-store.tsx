"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useChangeChatStatus, useMarkChatRead, useSendChatMessage, useSupportChats } from "@/api/chats/chats";
import type { ChatMessage, SupportChat } from "@/content/chats";

type Store = {
  chats: readonly SupportChat[];
  loading: boolean;
  error: string | null;
  send: (id: string, message: Pick<ChatMessage, "text" | "file"> & { upload?: File }) => void;
  markRead: (id: string) => void;
  escalate: (id: string, note: string) => void;
  resolve: (id: string) => void;
  reopen: (id: string) => void;
};

const ChatsContext = createContext<Store | null>(null);

export function ChatsProvider({ children }: { children: React.ReactNode }) {
  const { chats, isPending, error } = useSupportChats();
  const sender = useSendChatMessage();
  const reader = useMarkChatRead();
  const status = useChangeChatStatus();
  const { mutate: sendMessage } = sender;
  const { mutate: markThrough } = reader;
  const { mutate: changeStatus } = status;

  const find = useCallback((id: string) => chats.find((chat) => chat.id === id), [chats]);

  const send = useCallback<Store["send"]>(
    (id, message) => sendMessage({ chatId: id, text: message.text, file: message.upload }),
    [sendMessage],
  );
  const markRead = useCallback(
    (id: string) => {
      const chat = find(id);
      if (chat?.unread && chat.lastEntryId) markThrough({ chatId: id, throughEntryId: chat.lastEntryId });
    },
    [find, markThrough],
  );
  const change = useCallback(
    (id: string, action: "ESCALATE" | "RESOLVE" | "REOPEN", note?: string) => {
      const chat = find(id);
      if (chat?.version !== undefined) changeStatus({ chatId: id, version: chat.version, action, note });
    },
    [find, changeStatus],
  );
  const escalate = useCallback((id: string, note: string) => change(id, "ESCALATE", note), [change]);
  const resolve = useCallback((id: string) => change(id, "RESOLVE"), [change]);
  const reopen = useCallback((id: string) => change(id, "REOPEN"), [change]);

  const failed = error ?? sender.error ?? status.error;
  const value = useMemo(
    () => ({ chats, loading: isPending, error: failed?.message ?? null, send, markRead, escalate, resolve, reopen }),
    [chats, isPending, failed, send, markRead, escalate, resolve, reopen],
  );
  return <ChatsContext.Provider value={value}>{children}</ChatsContext.Provider>;
}

export function useChats() {
  const store = useContext(ChatsContext);
  if (!store) throw new Error("Chat components need <ChatsProvider> (app/(merchant)/chats/layout.tsx).");
  return store;
}
