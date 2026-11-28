"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useMarkAllNotificationsRead, useMarkNotificationRead, useMyNotifications } from "@/api/notifications/notifications";
import type { MerchantNotification, NotificationGroup } from "@/content/notifications";

type Store = {
  groups: readonly NotificationGroup[];
  latest: readonly MerchantNotification[];
  loading: boolean;
  isUnread: (item: MerchantNotification) => boolean;
  unreadCount: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
};

const NotificationsContext = createContext<Store | null>(null);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const { data, isPending } = useMyNotifications();
  const { mutate: markOne } = useMarkNotificationRead();
  const { mutate: markAll } = useMarkAllNotificationsRead();

  const isUnread = useCallback((item: MerchantNotification) => Boolean(item.unread), []);
  const markRead = useCallback(
    (id: string) => {
      const item = data?.latest.find((n) => n.id === id) ?? data?.groups.flatMap((g) => g.items).find((n) => n.id === id);
      if (item?.unread) markOne(id);
    },
    [data, markOne],
  );
  const markAllRead = useCallback(() => markAll(), [markAll]);

  const value = useMemo(
    () => ({
      groups: data?.groups ?? [],
      latest: data?.latest ?? [],
      loading: isPending,
      isUnread,
      unreadCount: data?.unreadCount ?? 0,
      markRead,
      markAllRead,
    }),
    [data, isPending, isUnread, markRead, markAllRead],
  );
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotifications() {
  const store = useContext(NotificationsContext);
  if (!store) throw new Error("Notification components need <NotificationsProvider> (app/(merchant)/layout.tsx).");
  return store;
}
