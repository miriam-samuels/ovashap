"use client";

import { ArrowRight, Bell } from "@phosphor-icons/react";
import Link from "next/link";
import { Popover } from "radix-ui";
import { useState } from "react";
import { NotificationItem } from "@/components/notifications/notification-item";
import { useNotifications } from "@/components/notifications/notifications-store";
import { NOTIFICATION_COPY } from "@/content/notifications";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";

const tones = {
  outline: { button: "border border-stroke-soft text-text-strong hover:bg-bg-layer", dot: "top-1.5 left-6.5" },
  default: { button: "bg-bg-layer text-text-strong hover:bg-bg-subtle", dot: "top-2 left-6.5" },
} as const;

export function NotificationsMenu({ tone = "default" }: { tone?: keyof typeof tones }) {
  const { latest, isUnread, unreadCount, markRead, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : "Notifications"}
        className={cn(
          "relative grid size-10 shrink-0 place-items-center rounded-full transition-colors outline-none",
          "focus-visible:ring-2 focus-visible:ring-primary-base data-[state=open]:bg-bg-layer",
          tones[tone].button,
        )}
      >
        <Bell aria-hidden className="size-6" />
        {unreadCount ? <span aria-hidden className={cn("absolute size-2 rounded-full bg-error-base", tones[tone].dot)} /> : null}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="end"
          sideOffset={12}
          collisionPadding={12}
          className="z-50 flex max-h-[calc(100dvh_-_--spacing(24))] w-100 max-w-[calc(100vw_-_--spacing(6))] flex-col overflow-hidden rounded-2xl border border-stroke-soft bg-bg-default shadow-xxl outline-none"
        >
          <div className="flex shrink-0 items-center gap-2 px-5 pt-5 pb-3">
            <h2 className="text-label-lg font-semibold text-text-strong">Notifications</h2>
            {unreadCount ? (
              <Badge tone="primary" variant="solid" size="xs">
                {unreadCount}
              </Badge>
            ) : null}
            <button
              type="button"
              onClick={markAllRead}
              disabled={!unreadCount}
              className="ml-auto rounded-full text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-primary-base disabled:text-text-disabled"
            >
              Mark all read
            </button>
          </div>
          <div className="flex min-h-0 flex-col gap-1 overflow-y-auto px-2">
            {latest.length === 0 ? (
              <p className="px-3 py-6 text-center text-paragraph-sm text-text-sub">{NOTIFICATION_COPY.empty.title}</p>
            ) : null}
            {latest.map((item) => (
              <NotificationItem
                key={item.id}
                item={item}
                size="sm"
                unread={isUnread(item)}
                onOpen={() => {
                  markRead(item.id);
                  setOpen(false);
                }}
              />
            ))}
          </div>
          <div className="shrink-0 p-3">
            <Button asChild hierarchy="muted" trailingIcon={ArrowRight} block>
              <Link href={ROUTES.notifications} onClick={() => setOpen(false)}>
                View all notifications
              </Link>
            </Button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
