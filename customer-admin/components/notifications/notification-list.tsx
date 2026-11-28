"use client";

import Link from "next/link";
import { useState } from "react";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleTabs, TableCard, Toolbar, ToolbarSpacer } from "@/components/ui/console-table";
import { EmptyResults } from "@/components/ui/empty-results";
import { NotificationIcon } from "@/components/ui/iconly";
import { NOTIFICATIONS } from "@/content/chats";
import { cn } from "@/lib/cn";

export function NotificationList() {
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [read, setRead] = useState<string[]>([]);
  const unread = NOTIFICATIONS.filter((item) => item.unread && !read.includes(item.id));
  const rows = tab === "unread" ? unread : NOTIFICATIONS;
  return (
    <TableCard>
      <Toolbar title="Notifications">
        <ToolbarSpacer />
        <ConsoleButton hierarchy="secondary" size="sm" disabled={!unread.length} onClick={() => setRead(NOTIFICATIONS.map((item) => item.id))}>
          Mark all as read
        </ConsoleButton>
      </Toolbar>
      <ConsoleTabs
        label="Notifications"
        tabs={[
          { value: "all", label: "All", count: NOTIFICATIONS.length },
          { value: "unread", label: "Unread", count: unread.length },
        ]}
        value={tab}
        onChange={setTab}
      />
      {rows.length ? (
        <ul>
          {rows.map((item) => {
            const isUnread = item.unread && !read.includes(item.id);
            return (
              <li key={item.id}>
                <Link
                  href={item.href}
                  onClick={() => setRead((ids) => [...ids, item.id])}
                  className={cn(
                    "flex items-start gap-3 border-t border-stroke-row px-5 py-4 outline-none transition-colors hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-inset",
                    isUnread && "bg-secondary-mute/50",
                  )}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-secondary-base/10 text-secondary-base">
                    <NotificationIcon aria-hidden className="size-5" />
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className={cn("text-paragraph-sm text-text-strong", isUnread && "font-semibold")}>{item.title}</span>
                    <span className="text-caption-xs text-text-sub">{item.body}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-2 text-caption-xs text-text-sub">
                    {item.when}
                    {isUnread ? <span aria-label="Unread" className="size-2 rounded-full bg-pink-base" /> : null}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyResults icon={NotificationIcon} title="You’re all caught up" className="border-t border-stroke-row">
          New alerts, approvals waiting for you and finished exports show here.
        </EmptyResults>
      )}
    </TableCard>
  );
}
