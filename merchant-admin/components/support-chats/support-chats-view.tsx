"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useChangeChatStatus, useChatMessages, useMarkChatRead, useSendChatMessage, useSupportChats } from "@/api/chats/chats";
import { ChatContext } from "@/components/support-chats/chat-context";
import { ChatInbox } from "@/components/support-chats/chat-inbox";
import { Conversation } from "@/components/support-chats/conversation";
import { Card } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/skeleton";

export function SupportChatsView({ initialId }: { initialId?: string }) {
  const pathname = usePathname();
  const { chats, isPending } = useSupportChats();
  const [chosen, setChosen] = useState(initialId);
  const conversation = useRef<HTMLDivElement>(null);
  const listed = chats.find((c) => c.id === chosen) ?? chats.find((c) => c.state === "Escalated") ?? chats[0];
  const messages = useChatMessages(listed?.id).data;
  const send = useSendChatMessage();
  const changeStatus = useChangeChatStatus();
  const { mutate: markRead } = useMarkChatRead();
  const error = send.error?.message ?? changeStatus.error?.message;

  useEffect(() => {
    if (listed?.unread && listed.lastEntryId) markRead({ chatId: listed.id, throughEntryId: listed.lastEntryId });
  }, [listed?.id, listed?.unread, listed?.lastEntryId, markRead]);

  if (!listed && isPending) return <PageSkeleton title={false} />;
  if (!listed) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">No support chats yet</p>
        <p className="text-paragraph-sm text-text-sub">Chats show here when a customer asks about a transaction.</p>
      </Card>
    );
  }
  const chat = { ...listed, messages: messages ?? listed.messages };

  const open = (id: string) => {
    setChosen(id);
    window.history.replaceState(null, "", `${pathname}?chat=${id}`);
    const top = conversation.current?.getBoundingClientRect().top ?? 0;
    if (top > window.innerHeight * 0.6) conversation.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="grid gap-4 @3xl:grid-cols-[--spacing(80)_minmax(0,1fr)] @5xl:grid-cols-[--spacing(80)_minmax(0,1fr)_--spacing(66)]">
      <ChatInbox chats={chats} activeId={chat.id} initialState={chat.state} onOpen={open} className="@3xl:h-173" />
      <div ref={conversation} className="flex min-w-0 scroll-mt-4 flex-col gap-2 @3xl:h-173">
        <Conversation
          key={chat.id}
          chat={chat}
          className="flex-1"
          onSend={(mode, text) => send.mutate({ chatId: chat.id, text, internal: mode === "note" })}
          sending={send.isPending}
          onHandBack={() => changeStatus.mutate({ chat, action: "HAND_BACK" })}
          onResolve={() => changeStatus.mutate({ chat, action: "RESOLVE" })}
        />
        {error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {error}
          </p>
        ) : null}
      </div>
      <ChatContext chat={chat} className="@3xl:col-span-2 @3xl:grid-cols-3 @5xl:col-span-1 @5xl:grid-cols-1" />
    </div>
  );
}
