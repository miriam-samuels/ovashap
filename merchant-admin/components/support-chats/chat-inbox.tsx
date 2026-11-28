"use client";

import { useState } from "react";
import { MerchantMark } from "@/components/transactions/cells";
import { Card } from "@/components/ui/card";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { SearchField } from "@/components/ui/list-controls";
import { CHAT_STATES, type ChatState, COUNTED_STATES, type SupportChat } from "@/content/support-chats";
import { cn } from "@/lib/cn";

export function ChatInbox({
  chats,
  activeId,
  initialState,
  onOpen,
  className,
}: {
  chats: readonly SupportChat[];
  activeId: string;
  initialState: ChatState;
  onOpen: (id: string) => void;
  className?: string;
}) {
  const [state, setState] = useState<ChatState>(initialState);
  const [query, setQuery] = useState("");
  const [merchant, setMerchant] = useState("all");

  const merchants = [...new Set(chats.map((chat) => chat.merchant))];
  const q = query.trim().toLowerCase();
  const shown = chats.filter(
    (chat) =>
      chat.state === state &&
      (merchant === "all" || chat.merchant === merchant) &&
      (!q || `${chat.customer} ${chat.id}`.toLowerCase().includes(q)),
  );

  return (
    <Card className={cn("min-h-0 gap-3 p-3", className)}>
      <SearchField size="sm" value={query} onChange={setQuery} placeholder="Search customer or ID" />
      <DropdownSelect
        variant="block"
        filter={{
          key: "merchant",
          label: "Merchant",
          chipPrefix: "Merchant",
          options: [{ value: "all", label: "All" }, ...merchants.map((name) => ({ value: name, label: name }))],
        }}
        value={merchant}
        onValueChange={setMerchant}
      />

      <div role="tablist" aria-label="Chat status" className="flex gap-1 rounded-full bg-bg-surface p-1">
        {CHAT_STATES.map((tab) => {
          const current = tab === state;
          return (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={current}
              onClick={() => setState(tab)}
              className={cn(
                "flex h-7.25 flex-1 items-center justify-center gap-1.5 rounded-full px-2.5 text-label-xs font-semibold whitespace-nowrap",
                "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                current ? "bg-primary-base text-text-inverse" : "text-text-sub hover:text-text-strong",
              )}
            >
              {tab}
              {COUNTED_STATES.has(tab) ? (
                <span className={current ? "text-opacity-white-8" : "text-text-soft"}>
                  {chats.filter((chat) => chat.state === tab).length}
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <ul aria-label={`${state} chats`} className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
        {shown.length === 0 ? <li className="p-6 text-center text-paragraph-sm text-text-sub">No chats here.</li> : null}
        {shown.map((chat) => (
          <li key={chat.id}>
            <button
              type="button"
              aria-current={chat.id === activeId ? "true" : undefined}
              onClick={() => onOpen(chat.id)}
              className={cn(
                "flex w-full items-center gap-3 rounded-2xl p-3 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                chat.id === activeId ? "bg-primary-mute" : "hover:bg-bg-surface",
              )}
            >
              <MerchantMark name={chat.merchant} size="md" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-label-sm font-semibold text-text-strong">{chat.customer}</span>
                  <span className="shrink-0 text-caption-sm font-medium text-primary-base">{chat.ago}</span>
                </span>
                <span className="truncate text-caption-sm font-semibold text-text-sub">
                  {chat.merchant} · {chat.id}
                </span>
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-paragraph-xs text-text-strong">{chat.last}</span>
                  {chat.unread > 0 ? (
                    <span className="grid size-4.5 shrink-0 place-items-center rounded-full bg-primary-base text-caption-sm font-semibold text-text-inverse">
                      <span className="sr-only">Unread: </span>
                      {chat.unread}
                    </span>
                  ) : null}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
