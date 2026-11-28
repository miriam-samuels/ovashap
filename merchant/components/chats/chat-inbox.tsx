"use client";

import { shortId } from "@/lib/short-id";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { Avatar } from "@/components/ui/avatar";
import { CHAT_STATES, type ChatState, lastMessage, type SupportChat } from "@/content/chats";
import { cn } from "@/lib/cn";

const COUNTED: ReadonlySet<ChatState> = new Set(["Open", "Escalated"]);

export function ChatInbox({
  chats,
  tab,
  onTab,
  query,
  onQuery,
  selectedId,
  onSelect,
  className,
}: {
  chats: readonly SupportChat[];
  tab: ChatState;
  onTab: (tab: ChatState) => void;
  query: string;
  onQuery: (query: string) => void;
  selectedId?: string;
  onSelect: (chat: SupportChat) => void;
  className?: string;
}) {
  const q = query.trim().toLowerCase();
  const shown = chats.filter((chat) => chat.state === tab && (!q || `${chat.customer} ${chat.txId}`.toLowerCase().includes(q)));

  return (
    <section
      aria-label="Chats"
      className={cn("flex min-h-0 flex-col gap-3 rounded-2xl border border-stroke-soft bg-bg-default p-3 shadow-xs", className)}
    >
      <label className="flex h-8 shrink-0 items-center gap-2 rounded-lg bg-bg-layer px-3 text-text-soft focus-within:ring-2 focus-within:ring-primary-base">
        <MagnifyingGlass aria-hidden className="size-5 shrink-0" />
        <input
          value={query}
          onChange={(event) => onQuery(event.target.value)}
          placeholder="Search customer or ID"
          aria-label="Search customer or ID"
          className="min-w-0 flex-1 bg-transparent text-label-sm font-normal text-text-strong outline-none placeholder:text-text-soft"
        />
        {query ? (
          <button type="button" aria-label="Clear search" onClick={() => onQuery("")} className="rounded-full outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base">
            <X aria-hidden className="size-3.5" />
          </button>
        ) : null}
      </label>

      <div role="tablist" aria-label="Chat status" className="flex shrink-0 gap-1 rounded-full bg-bg-surface p-1">
        {CHAT_STATES.map((state) => {
          const selected = state === tab;
          const count = chats.filter((chat) => chat.state === state).length;
          return (
            <button
              key={state}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => onTab(state)}
              className={cn(
                "flex min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-label-xs font-semibold whitespace-nowrap outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
                selected ? "bg-primary-base text-text-inverse" : "text-text-sub hover:text-text-strong",
              )}
            >
              {state}
              {COUNTED.has(state) ? <span className={selected ? "text-opacity-white-8" : "text-text-soft"}>{count}</span> : null}
            </button>
          );
        })}
      </div>

      <ul className="-mx-1 flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto px-1">
        {shown.length === 0 ? (
          <li className="px-3 py-10 text-center text-paragraph-sm text-text-soft">{q ? "No chats match your search." : `No ${tab.toLowerCase()} chats.`}</li>
        ) : (
          shown.map((chat) => <InboxItem key={chat.id} chat={chat} selected={chat.id === selectedId} onSelect={() => onSelect(chat)} />)
        )}
      </ul>
    </section>
  );
}

function InboxItem({ chat, selected, onSelect }: { chat: SupportChat; selected: boolean; onSelect: () => void }) {
  const unread = chat.unread > 0;
  return (
    <li>
      <button
        type="button"
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "flex w-full items-start gap-3 rounded-xl p-3 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-primary-base",
          selected ? "bg-primary-mute" : "hover:bg-bg-surface",
        )}
      >
        <Avatar name={chat.customer} tone={chat.tone === "neutral" ? undefined : chat.tone} size="md" />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="flex items-center gap-2">
            <span className="min-w-0 flex-1 truncate text-label-sm font-semibold text-text-strong">{chat.customer}</span>
            <span className={cn("shrink-0 text-caption-sm font-medium", unread ? "text-primary-base" : "text-text-soft")}>{chat.ago}</span>
          </span>
          <span className="text-caption-sm font-semibold text-text-sub">
            {shortId(chat.txId)} · {chat.type}
          </span>
          <span className="flex items-center gap-2">
            <span className={cn("min-w-0 flex-1 truncate text-caption-md", unread ? "font-medium text-text-strong" : "text-text-soft")}>{lastMessage(chat)}</span>
            {unread ? (
              <span className="grid size-4.5 shrink-0 place-items-center rounded-full bg-primary-base text-label-xs font-bold text-text-inverse">
                <span className="sr-only">Unread messages: </span>
                {chat.unread}
              </span>
            ) : null}
          </span>
        </span>
      </button>
    </li>
  );
}
