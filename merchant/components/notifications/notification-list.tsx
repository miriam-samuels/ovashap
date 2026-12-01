"use client";

import { Check } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import { NotificationItem } from "@/components/notifications/notification-item";
import { useNotifications } from "@/components/notifications/notifications-store";
import { PageHeader } from "@/components/layout/page";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { SectionLabel } from "@/components/ui/section-label";
import { NOTIFICATION_COPY } from "@/content/notifications";

export function NotificationList() {
  const { groups, loading, isUnread, unreadCount, markRead, markAllRead } = useNotifications();
  const empty = !loading && groups.length === 0;
  const unread = unreadCount;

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
          empty ? undefined : (
            <Button hierarchy="neutral" leadingIcon={Check} disabled={!unread} onClick={markAllRead}>
              Mark all read
            </Button>
          )
        }
      />
      {loading ? null : empty ? (
        <Card radius="2xl">
          <EmptyState
            size="xl"
            art={<Image src="/illustrations/caught-up.svg" alt="" width={96} height={111} unoptimized />}
            title={NOTIFICATION_COPY.empty.title}
          >
            {NOTIFICATION_COPY.empty.body}
          </EmptyState>
        </Card>
      ) : (
        <Card radius="2xl" className="gap-2 p-3">
          {groups.map((group) => (
            <section key={group.label} aria-label={group.label} className="flex flex-col gap-2">
              <SectionLabel className="px-4 pt-3 pb-1">{group.label}</SectionLabel>
              {group.items.map((item) => (
                <NotificationItem key={item.id} item={item} unread={isUnread(item)} onOpen={() => markRead(item.id)} />
              ))}
            </section>
          ))}
        </Card>
      )}
    </>
  );
}
