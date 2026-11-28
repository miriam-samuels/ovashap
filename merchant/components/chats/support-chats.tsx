"use client";

import { shortId } from "@/lib/short-id";
import { ArrowUpRight, ChatCircleDots, CheckCircle } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useChatMessages } from "@/api/chats/chats";
import { type ChatAction, ChatConversation } from "@/components/chats/chat-conversation";
import { ChatInbox } from "@/components/chats/chat-inbox";
import { ChatSidePanel } from "@/components/chats/chat-side-panel";
import { useChats } from "@/components/chats/chats-store";
import { PageHeader } from "@/components/layout/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { TextArea } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import { CHAT_COPY, type ChatState, type SupportChat } from "@/content/chats";
import { cn } from "@/lib/cn";

const PANES_HEIGHT = "h-[calc(100dvh_-_--spacing(60))] min-h-120 lg:h-[calc(100dvh_-_--spacing(51))] lg:min-h-155";

function ChatSummary({ chat }: { chat: SupportChat }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-bg-surface px-3.5 py-3">
      <CoinIcon coin={chat.coin} size="md" />
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-label-sm font-semibold text-text-strong">
          {shortId(chat.txId)} · {chat.customer}
        </span>
        <span className="truncate text-caption-md text-text-soft">
          {chat.type} · {chat.amount}
          {chat.payout ? ` → ${chat.payout}` : ""}
        </span>
      </div>
    </div>
  );
}

function EscalateDialog({ chat, onClose, onEscalate }: { chat: SupportChat; onClose: () => void; onEscalate: (note: string) => void }) {
  const [note, setNote] = useState("");
  return (
    <Modal
      open
      onOpenChange={(open) => (open ? null : onClose())}
      icon={ArrowUpRight}
      tone="warning"
      size="sm"
      title={CHAT_COPY.escalate.title}
      description={CHAT_COPY.escalate.body}
      onSubmit={() => {
        if (!note.trim()) return;
        onEscalate(note.trim());
      }}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" hierarchy="warning" size="lg" leadingIcon={ArrowUpRight} disabled={!note.trim()}>
            Escalate
          </Button>
        </>
      }
    >
      <ChatSummary chat={chat} />
      <TextArea
        size="lg"
        label="Note for Ovashap"
        hint={CHAT_COPY.escalate.noteHint}
        placeholder="What’s wrong, and what you’ve checked so far"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        autoFocus
      />
    </Modal>
  );
}

function ResolveDialog({ chat, onClose, onResolve }: { chat: SupportChat; onClose: () => void; onResolve: () => void }) {
  const first = chat.customer.split(" ")[0];
  const flag = chat.type === "Sale" ? ` and the Disputed flag on ${shortId(chat.txId)} is cleared` : "";
  return (
    <Modal
      open
      onOpenChange={(open) => (open ? null : onClose())}
      icon={CheckCircle}
      tone="success"
      size="sm"
      title="Resolve this chat?"
      description={`The chat moves to Resolved${flag}. If ${first} sends a new message, it reopens.`}
      footer={
        <>
          <Button hierarchy="muted" size="lg" onClick={onClose}>
            Cancel
          </Button>
          <Button size="lg" onClick={onResolve}>
            Resolve chat
          </Button>
        </>
      }
    >
      <ChatSummary chat={chat} />
    </Modal>
  );
}

export function SupportChats({ chatId }: { chatId?: string }) {
  const router = useRouter();
  const { chats, loading, error, send, markRead, escalate, resolve, reopen } = useChats();
  const listed = chats.find((c) => c.id === chatId) ?? chats[0];
  const messages = useChatMessages(listed?.id).data;
  const chat = listed && { ...listed, messages: messages ?? listed.messages };
  const [tab, setTab] = useState<ChatState>(chat?.state ?? "Open");
  const [query, setQuery] = useState("");
  const [dialog, setDialog] = useState<Exclude<ChatAction, "reopen"> | null>(null);

  const shownId = listed?.id;
  const shownUnread = listed?.unread ?? 0;
  const shownLast = listed?.lastEntryId;
  const marked = useRef<string | undefined>(undefined);
  useEffect(() => {
    if (!shownId || !shownUnread || !shownLast || marked.current === shownLast) return;
    marked.current = shownLast;
    markRead(shownId);
  }, [shownId, shownUnread, shownLast, markRead]);

  if (loading) return <PageHeader title="Support chats" />;
  if (!chat) {
    return (
      <>
        <PageHeader title="Support chats" />
        {error ? <p className="text-paragraph-sm text-error-base">{error}</p> : null}
        <Card radius="2xl">
          <EmptyState size="xl" art={<IconTile icon={ChatCircleDots} tone="primary" size="lg" />} title={CHAT_COPY.empty.title}>
            {CHAT_COPY.empty.body}
          </EmptyState>
        </Card>
      </>
    );
  }

  const act = (action: ChatAction) => {
    if (action === "reopen") {
      reopen(chat.id);
      setTab("Open");
    } else setDialog(action);
  };
  const open = (target: SupportChat) => router.push(ROUTES.chat(target.id), { scroll: false });
  const showing = chatId ? "chat" : "inbox";

  return (
    <>
      <PageHeader title="Support chats" />
      {error ? <p className="text-paragraph-sm text-error-base">{error}</p> : null}
      <div className={cn("@container/chats flex gap-4", PANES_HEIGHT)}>
        <ChatInbox
          chats={chats}
          tab={tab}
          onTab={setTab}
          query={query}
          onQuery={setQuery}
          selectedId={chat.id}
          onSelect={open}
          className={cn("w-full @2xl/chats:flex @2xl/chats:w-75 @2xl/chats:shrink-0", showing === "inbox" ? "flex" : "hidden")}
        />
        <ChatConversation
          chat={chat}
          onAction={act}
          onSend={(message) => send(chat.id, message)}
          className={cn("flex-1 @2xl/chats:flex", showing === "chat" ? "flex" : "hidden")}
        />
        <ChatSidePanel chat={chat} className="hidden w-70 shrink-0 @5xl/chats:flex" />
      </div>
      {dialog === "escalate" ? (
        <EscalateDialog
          chat={chat}
          onClose={() => setDialog(null)}
          onEscalate={(note) => {
            escalate(chat.id, note);
            setTab("Escalated");
            setDialog(null);
          }}
        />
      ) : null}
      {dialog === "resolve" ? (
        <ResolveDialog
          chat={chat}
          onClose={() => setDialog(null)}
          onResolve={() => {
            resolve(chat.id);
            setTab("Resolved");
            setDialog(null);
          }}
        />
      ) : null}
    </>
  );
}
