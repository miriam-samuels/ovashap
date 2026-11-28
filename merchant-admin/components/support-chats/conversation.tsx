"use client";

import {
  ArrowCounterClockwise,
  ChatCircleDots,
  CheckCircle,
  Info,
  Lock,
  PaperPlaneRight,
  Paperclip,
  ShieldCheck,
} from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { MerchantMark } from "@/components/transactions/cells";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { toneFor } from "@/api/customers/customers";
import type { ChatMessage, ChatState, SupportChat } from "@/content/support-chats";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

export const CHAT_STATE_TONE: Record<ChatState, Tone> = { Escalated: "warning", Open: "primary", Resolved: "success" };

type Mode = "reply" | "note";

const MODES = [
  { value: "reply", label: "Reply", icon: ChatCircleDots, on: "bg-primary-mute text-primary-dark" },
  { value: "note", label: "Internal note", icon: Lock, on: "bg-warning-mute text-warning-dark" },
] as const;

const BUBBLES = {
  customer: "rounded-bl-xs border border-stroke-soft bg-bg-default text-text-strong",
  merchant: "rounded-bl-xs bg-primary-mute text-text-strong",
  admin: "rounded-br-xs bg-secondary-base text-text-inverse",
} as const;

function Message({ message, chat }: { message: ChatMessage; chat: SupportChat }) {
  if (message.from === "note") {
    return (
      <div className="flex flex-col gap-1 rounded-xl bg-warning-mute px-4 py-3">
        <p className="flex items-center gap-1.5 text-caption-sm font-semibold text-warning-dark">
          <Lock aria-hidden className="size-3.5 shrink-0" />
          Internal note from {message.by} · {message.time}
        </p>
        <p className="text-paragraph-sm text-text-strong">{message.text}</p>
      </div>
    );
  }
  const mine = message.from === "admin";
  const who = { customer: "Customer", merchant: `Merchant · ${chat.merchant}`, admin: "You" }[message.from];
  return (
    <div className={cn("flex items-end gap-2.5", mine && "justify-end")}>
      {message.from === "customer" ? (
        <Avatar name={chat.customer} tone={chat.customerId ? toneFor(chat.customerId) : "success"} size="chat" />
      ) : null}
      {message.from === "merchant" ? <MerchantMark name={chat.merchant} /> : null}
      <div className={cn("flex min-w-0 max-w-90 flex-1 flex-col gap-1", mine && "items-end")}>
        <p className="flex gap-1.5 text-caption-sm">
          <span className={cn("font-semibold", mine ? "text-secondary-dark" : "text-text-sub")}>{who}</span>
          <span className="text-text-soft">· {message.time}</span>
        </p>
        <p className={cn("w-full rounded-2xl px-4 py-3 text-paragraph-sm", BUBBLES[message.from])}>{message.text}</p>
      </div>
      {mine ? (
        <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-base text-text-inverse">
          <ShieldCheck className="size-4" />
        </span>
      ) : null}
    </div>
  );
}

export function Conversation({
  chat,
  onSend,
  sending = false,
  onHandBack,
  onResolve,
  className,
}: {
  chat: SupportChat;
  onSend: (mode: Mode, text: string) => void;
  sending?: boolean;
  onHandBack: () => void;
  onResolve: () => void;
  className?: string;
}) {
  const [mode, setMode] = useState<Mode>(chat.state === "Escalated" ? "reply" : "note");
  const [text, setText] = useState("");
  const thread = useRef<HTMLDivElement>(null);
  const firstName = chat.customer.split(" ")[0];
  const note = mode === "note";

  useEffect(() => {
    thread.current?.scrollTo({ top: thread.current.scrollHeight });
  }, [chat.messages.length]);

  const send = () => {
    if (!text.trim() || sending) return;
    onSend(mode, text.trim());
    setText("");
  };

  return (
    <Card className={cn("@container min-h-0 gap-0", className)}>
      <div className="flex flex-col gap-3 px-5 py-3.5 @md:flex-row @md:items-center">
        <div className="flex min-w-0 flex-1 flex-col items-start gap-3 @md:flex-row @md:items-center">
          <Avatar name={chat.customer} tone={chat.customerId ? toneFor(chat.customerId) : "success"} size="md" />
          <div className="flex w-full min-w-0 flex-1 flex-col gap-0.5">
            <p className="flex items-center gap-2">
              <span className="truncate text-label-md font-semibold text-text-strong">{chat.customer}</span>
              <Badge tone={CHAT_STATE_TONE[chat.state]} size="xs">
                {chat.state}
              </Badge>
            </p>
            <p className="truncate text-caption-md text-text-soft">
              {chat.merchant} · {chat.id} · {chat.summary}
            </p>
          </div>
        </div>
        {chat.state !== "Resolved" ? (
          <div className="flex flex-col gap-3 @md:flex-row">
            {chat.state === "Escalated" ? (
              <Button hierarchy="muted" size="sm" leadingIcon={ArrowCounterClockwise} onClick={onHandBack}>
                Hand back
              </Button>
            ) : null}
            <Button size="sm" leadingIcon={CheckCircle} onClick={onResolve}>
              Resolve
            </Button>
          </div>
        ) : null}
      </div>

      <p className="flex items-center gap-2 bg-primary-mute px-5 py-2.5 text-label-sm font-medium text-primary-dark">
        <Info aria-hidden className="size-4 shrink-0" />
        Your replies appear to the customer as {chat.merchant}.
      </p>

      <div ref={thread} className="min-h-0 flex-1 overflow-y-auto bg-bg-surface">
        <div className="flex min-h-full flex-col justify-end gap-3.5 px-6 py-5">
          {chat.messages.map((message, index) => (
            <Message key={index} message={message} chat={chat} />
          ))}
        </div>
      </div>

      {chat.state !== "Resolved" ? (
        <div className="flex flex-col gap-2.5 px-4 py-3.5">
          <div role="radiogroup" aria-label="Message type" className="flex gap-1">
            {MODES.map((option) => (
              <button
                key={option.value}
                type="button"
                role="radio"
                aria-checked={mode === option.value}
                onClick={() => setMode(option.value)}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3 py-1.5 text-label-xs font-semibold",
                  "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                  mode === option.value ? option.on : "text-text-sub hover:text-text-strong",
                )}
              >
                <option.icon aria-hidden className="size-3.5" />
                {option.label}
              </button>
            ))}
          </div>
          <div className={cn("flex items-center gap-2 rounded-2xl p-2", note ? "bg-warning-mute" : "bg-bg-surface")}>
            <IconButton icon={Paperclip} label="Attach a file" tone="tertiary" />
            <textarea
              rows={1}
              aria-label={note ? "Internal note" : `Reply to ${firstName}`}
              placeholder={note ? "Add an internal note…" : `Write a reply to ${firstName}…`}
              value={text}
              onChange={(event) => setText(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  send();
                }
              }}
              className="field-sizing-content max-h-30 min-w-0 flex-1 resize-none bg-transparent text-paragraph-sm text-text-strong outline-none placeholder:text-text-soft"
            />
            <Button trailingIcon={PaperPlaneRight} loading={sending} onClick={send}>
              {note ? "Add note" : "Send"}
            </Button>
          </div>
        </div>
      ) : null}
    </Card>
  );
}
