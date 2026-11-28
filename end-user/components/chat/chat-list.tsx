"use client";

import { shortId } from "@/lib/short-id";
import Link from "next/link";
import { useState } from "react";
import { useChats } from "@/components/chat/chat-store";
import { useWallet } from "@/components/wallet/wallet-store";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Badge } from "@/components/ui/badge";
import { CountPill } from "@/components/ui/count-pill";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { ROUTES } from "@/constants/routes";
import { type Chat, type ChatMessage, CHAT_STATUS_TONES, type ChatStatus } from "@/content/chats";
import type { Activity } from "@/content/wallet";
import { dayLabel, describeActivity } from "@/lib/activity";
import { cn } from "@/lib/cn";
import { useMerchant } from "@/components/providers/merchant-provider";
import { SkeletonRows } from "@/components/ui/skeleton";
import { useSupportChats } from "@/api/chats/chats";

const TABS: readonly { value: ChatStatus; label: string }[] = [
  { value: "Open", label: "Open" },
  { value: "Resolved", label: "Resolved" },
];

const KINDS: Record<Activity["kind"], string> = { sale: "Sale", deposit: "Deposit", withdrawal: "Withdrawal" };

function chatTitle(item: Activity) {
  const amount = describeActivity(item).value.replace(/^[+−]/, "");
  return `${KINDS[item.kind]} ${shortId(item.id)} · ${amount}`;
}

function preview(message: ChatMessage, merchant: { name: string }) {
  const what = message.text ?? message.file?.name ?? "";
  if (message.from === "system") return what;
  return `${message.from === "me" ? "You" : merchant.name}: ${what}`;
}

function when(message: ChatMessage) {
  const day = dayLabel(message.date);
  return day === "Today" ? message.time : day;
}

export function ChatList({ initialTab = "Open" }: { initialTab?: ChatStatus }) {
  const { chats } = useChats();
  const chatsLoading = useSupportChats().isPending;
  const { activity } = useWallet();
  const [tab, setTab] = useState<ChatStatus>(initialTab);
  const shown = chats.filter((chat) => chat.status === tab && chat.messages.length > 0);

  return (
    <FlowScreen
      back={ROUTES.profile}
      backHistory
      gap={4}
      title="My chats"
      description="To start a new chat, open a transaction in Activity and tap Get help."
    >
      <SegmentedControl label="Chats" options={TABS} value={tab} onValueChange={setTab} size="md" track="layer" className="flex w-full" />
      {shown.length ? (
        <ul className="flex flex-col gap-2 py-1">
          {shown.map((chat) => {
            const item = activity.find((entry) => entry.id === chat.id);
            return item ? <ChatRow key={chat.id} chat={chat} item={item} /> : null;
          })}
        </ul>
      ) : chatsLoading ? (
        <SkeletonRows rows={4} className="-mx-4" />
      ) : null}
    </FlowScreen>
  );
}

function ChatRow({ chat, item }: { chat: Chat; item: Activity }) {
  const merchant = useMerchant();
  const last = chat.messages[chat.messages.length - 1];
  return (
    <li>
      <Link
        href={ROUTES.chat(chat.id)}
        className="flex flex-col gap-1 rounded-lg bg-bg-surface px-4 py-3.5 outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="truncate text-label-md font-semibold text-text-strong">{chatTitle(item)}</span>
          <span className="shrink-0 text-paragraph-xs text-text-soft">{when(last)}</span>
        </span>
        <span className={cn("line-clamp-2 text-paragraph-sm", chat.unread ? "text-text-strong" : "text-text-sub")}>{preview(last, merchant)}</span>
        <span className="flex items-center justify-between gap-3">
          <Badge tone={CHAT_STATUS_TONES[chat.status]} size="sm">
            {chat.status}
          </Badge>
          {chat.unread ? (
            <span className="flex items-center">
              <CountPill tone="primary" count={chat.unread} className="px-1.75" />
              <span className="sr-only">unread</span>
            </span>
          ) : null}
        </span>
      </Link>
    </li>
  );
}
