"use client";

import {
  Bank,
  ChatCircleDots,
  Check,
  Globe,
  ListChecks,
  Prohibit,
  ShieldCheck,
  Storefront,
  Warning,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useNotifications } from "@/api/notifications/notifications";
import { PageHeader } from "@/components/layout/page";
import { PageAction } from "@/components/layout/page-action";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { SectionLabel } from "@/components/ui/section-label";
import type { AdminNotification, NotificationKind } from "@/content/notifications";
import { cn } from "@/lib/cn";
import { SkeletonRows } from "@/components/ui/skeleton";

const ICONS: Record<NotificationKind, Icon> = {
  bank: Bank,
  chat: ChatCircleDots,
  warning: Warning,
  prohibit: Prohibit,
  store: Storefront,
  recon: ListChecks,
  globe: Globe,
  shield: ShieldCheck,
};

function Item({ item, unread, onOpen }: { item: AdminNotification; unread: boolean; onOpen: () => void }) {
  const body = (
    <>
      <IconTile icon={ICONS[item.kind]} tone={item.tone} size="md" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className="min-w-0 flex-1 text-label-md font-semibold text-text-strong">{item.title}</span>
          <span className="shrink-0 text-caption-md font-medium text-text-soft">{item.when}</span>
          {unread ? (
            <span className="size-2 shrink-0 rounded-full bg-primary-base">
              <span className="sr-only">Unread</span>
            </span>
          ) : null}
        </span>
        <span className="text-paragraph-sm text-text-sub">{item.body}</span>
      </span>
    </>
  );
  const className = cn(
    "flex flex-col items-start gap-4 rounded-2xl p-4 transition-colors @xl:flex-row",
    !unread && "opacity-55",
    item.href && "outline-none hover:bg-bg-surface hover:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-base",
  );
  return item.href ? (
    <Link href={item.href} onClick={onOpen} className={className}>
      {body}
    </Link>
  ) : (
    <div className={className}>{body}</div>
  );
}

export function NotificationList() {
  const { data } = useNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const groups = data?.groups ?? [];
  const isUnread = (item: AdminNotification) => Boolean(item.unread);
  const unread = data?.unreadCount ?? 0;

  return (
    <>
      <PageHeader
        title="Notifications"
        wrap
        badge={
          unread ? (
            <Badge tone="primary" size="md">
              {unread} unread
            </Badge>
          ) : undefined
        }
        actions={
          <PageAction leadingIcon={Check} disabled={!unread} loading={markAll.isPending} onClick={() => markAll.mutate()}>
            Mark all read
          </PageAction>
        }
      />
      <Card className="gap-2 p-3">
        {!data ? <SkeletonRows rows={5} /> : null}
        {data && groups.length === 0 ? <p className="px-4 py-6 text-paragraph-sm text-text-sub">No notifications yet.</p> : null}
        {groups.map((group) => (
          <section key={group.label} aria-label={group.label} className="flex flex-col gap-2">
            <SectionLabel className="px-4 pt-3 pb-1">{group.label}</SectionLabel>
            {group.items.map((item) => (
              <Item
                key={item.id}
                item={item}
                unread={isUnread(item)}
                onOpen={() => item.unread && markRead.mutate(item.id)}
              />
            ))}
          </section>
        ))}
      </Card>
    </>
  );
}
