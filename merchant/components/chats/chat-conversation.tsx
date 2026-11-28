"use client";

import { formatBytes } from "@/lib/bytes";
import { shortId } from "@/lib/short-id";
import {
  ArrowCounterClockwise,
  ArrowLeft,
  ArrowUpRight,
  CheckCircle,
  Image as ImageIcon,
  Lock,
  Paperclip,
  PaperPlaneRight,
  ShieldCheck,
} from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { openPrivateFile } from "@/api/private-files";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import { CHAT_STATE_TONE, type ChatFile, type ChatMessage, type SupportChat } from "@/content/chats";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";
import { cn } from "@/lib/cn";

export type ChatAction = "escalate" | "resolve" | "reopen";

type Outgoing = Pick<ChatMessage, "text" | "file"> & { upload?: File };

const avatarTone = (chat: SupportChat) => (chat.tone === "neutral" ? undefined : chat.tone);

function Header({ chat, onAction }: { chat: SupportChat; onAction: (action: ChatAction) => void }) {
  return (
    <div className="flex shrink-0 flex-wrap items-center gap-3 px-4 py-4 @xl:px-5">
      <IconButton asChild icon={ArrowLeft} label="Back to chats" size="sm" className="@2xl/chats:hidden">
        <Link href={ROUTES.chats} />
      </IconButton>
      <Avatar name={chat.customer} tone={avatarTone(chat)} size="md" />
      <div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5">
        <div className="flex min-w-0 items-center gap-2">
          <h2 className="truncate text-label-md font-semibold text-text-strong">{chat.customer}</h2>
          <Badge tone={CHAT_STATE_TONE[chat.state]} size="xs">
            {chat.state}
          </Badge>
        </div>
        <p className="truncate text-caption-md text-text-soft">
          {shortId(chat.txId)} · {chat.type} · {chat.amount}
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        {chat.state === "Open" ? (
          <Button hierarchy="muted" size="sm" leadingIcon={ArrowUpRight} onClick={() => onAction("escalate")}>
            Escalate
          </Button>
        ) : null}
        {chat.state === "Resolved" ? (
          <Button hierarchy="neutral" size="sm" leadingIcon={ArrowCounterClockwise} onClick={() => onAction("reopen")}>
            Reopen
          </Button>
        ) : (
          <Button size="sm" leadingIcon={CheckCircle} onClick={() => onAction("resolve")}>
            Resolve
          </Button>
        )}
      </div>
    </div>
  );
}

function Attachment({ file, mine }: { file: ChatFile; mine: boolean }) {
  const [failed, setFailed] = useState(false);
  const Tag = file.path ? "button" : "span";
  return (
    <Tag
      {...(file.path
        ? { type: "button" as const, onClick: () => openPrivateFile(file.path ?? "").catch(() => setFailed(true)) }
        : {})}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
        mine ? "bg-opacity-white-2" : "bg-bg-surface",
      )}
    >
      <IconTile icon={ImageIcon} tone="neutral" size="sm" />
      <span className="flex min-w-0 flex-col">
        <span className={cn("truncate text-label-sm font-semibold", mine ? "text-text-inverse" : "text-text-strong")}>{file.name}</span>
        <span className={cn("text-caption-md", mine ? "text-opacity-white-8" : "text-text-soft")}>
          {failed ? "Couldn’t open this file" : file.meta}
        </span>
      </span>
    </Tag>
  );
}

const AUTHORS = {
  Customer: { side: "start", bubble: "rounded-bl-xs bg-bg-default text-text-strong shadow-xs", label: "text-text-sub" },
  You: { side: "end", bubble: "rounded-br-xs bg-primary-base text-text-inverse", label: "text-text-sub" },
  Ovashap: { side: "start", bubble: "rounded-bl-xs bg-secondary-mute text-text-strong", label: "text-secondary-dark" },
} as const;

function Message({ chat, message }: { chat: SupportChat; message: ChatMessage }) {
  const business = useCurrentMerchant();
  if (message.from === "System") {
    return (
      <p className="self-center text-center text-caption-md text-text-soft">
        {message.text} · {message.time}
      </p>
    );
  }
  if (message.from === "Note") {
    return (
      <div className="flex flex-col gap-1 rounded-xl bg-warning-mute px-4 py-3">
        <p className="flex items-center gap-1.5 text-caption-sm font-semibold text-warning-dark">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          Internal note · never shown to the customer · {message.time}
        </p>
        <p className="text-paragraph-sm text-text-strong">{message.text}</p>
      </div>
    );
  }
  const author = AUTHORS[message.from];
  const mine = message.from === "You";
  const mark = {
    Customer: <Avatar name={chat.customer} tone={avatarTone(chat)} size="sm" />,
    You: <MerchantLogo initials={business.initials} src={business.logoUrl} color={business.color} size="sm" />,
    Ovashap: (
      <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-base text-text-inverse">
        <ShieldCheck className="size-4" />
      </span>
    ),
  }[message.from];

  return (
    <div className={cn("flex items-end gap-2.5", author.side === "end" && "flex-row-reverse")}>
      {mark}
      <div className={cn("flex max-w-4/5 min-w-0 flex-col gap-1 @xl:max-w-95", author.side === "end" && "items-end")}>
        <p className="text-caption-sm">
          <span className={cn("font-semibold", author.label)}>{message.from}</span>
          <span className="text-text-soft"> · {message.time}</span>
        </p>
        <div className={cn("flex flex-col gap-2 rounded-2xl px-4 py-3 text-paragraph-sm break-words", author.bubble)}>
          {message.text ? <p>{message.text}</p> : null}
          {message.file ? <Attachment file={message.file} mine={mine} /> : null}
        </div>
      </div>
    </div>
  );
}

function Composer({ onSend }: { onSend: (message: Outgoing) => void }) {
  const [text, setText] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!text.trim()) return input.current?.focus();
        onSend({ text: text.trim() });
        setText("");
      }}
      className="shrink-0 p-3 @xl:p-4"
    >
      <div className="flex items-center gap-2 rounded-2xl bg-bg-surface p-2 focus-within:ring-2 focus-within:ring-primary-base">
        <IconButton type="button" icon={Paperclip} label="Attach a file" tone="tertiary" onClick={() => file.current?.click()} />
        <input
          ref={file}
          type="file"
          accept=".pdf,.png,.jpg,.jpeg,.heic,.mp4,.mov"
          className="hidden"
          onChange={(event) => {
            const picked = event.target.files?.[0];
            if (picked) {
              const kind = (picked.name.split(".").pop() ?? "file").toUpperCase();
              onSend({ text: "", file: { name: picked.name, meta: `${kind} · ${formatBytes(picked.size)}` }, upload: picked });
            }
            event.target.value = "";
          }}
        />
        <input
          ref={input}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Write a reply…"
          aria-label="Write a reply"
          className="min-w-0 flex-1 bg-transparent text-paragraph-sm text-text-strong outline-none placeholder:text-text-soft"
        />
        <Button type="submit" trailingIcon={PaperPlaneRight}>
          Send
        </Button>
      </div>
    </form>
  );
}

export function ChatConversation({
  chat,
  onAction,
  onSend,
  className,
}: {
  chat: SupportChat;
  onAction: (action: ChatAction) => void;
  onSend: (message: Outgoing) => void;
  className?: string;
}) {
  const list = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const box = list.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [chat.id, chat.messages.length, chat.state]);

  return (
    <section
      aria-label={`Chat with ${chat.customer}`}
      className={cn("@container flex min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-stroke-soft bg-bg-default shadow-xs", className)}
    >
      <Header chat={chat} onAction={onAction} />
      <div ref={list} className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain bg-bg-surface p-4 @xl:p-6">
        <div aria-hidden className="mt-auto" />
        {chat.messages.map((message, index) => (
          <Message key={`${message.time}-${index}`} chat={chat} message={message} />
        ))}
        {chat.state === "Resolved" ? (
          <p className="inline-flex items-center gap-1.5 self-start rounded-full bg-success-mute px-2.5 py-1 text-caption-sm font-semibold text-success-dark">
            <CheckCircle aria-hidden className="size-3.5" />
            You resolved this chat{chat.resolvedAt ? ` · ${chat.resolvedAt}` : ""}
            {chat.type === "Sale" ? " · Disputed flag cleared" : ""}
          </p>
        ) : null}
      </div>
      <Composer key={chat.id} onSend={onSend} />
    </section>
  );
}
