"use client";

import { useMarkAllNotificationsRead, useMarkNotificationRead, useMyNotifications } from "@/api/notifications/notifications";
import type { Notice } from "@/content/notifications";

const NONE: readonly Notice[] = [];

export function NoticeProvider({ children }: { children: React.ReactNode }) {
  return children;
}

export function useNotices() {
  const { data } = useMyNotifications();
  const markRead = useMarkNotificationRead();
  const markAll = useMarkAllNotificationsRead();
  const notices = data?.notices ?? NONE;
  return {
    notices,
    loading: !data,
    unread: (data?.unreadCount ?? 0) > 0,
    markRead: (id: string) => {
      if (notices.some((notice) => notice.id === id && notice.unread)) markRead.mutate(id);
    },
    markAllRead: () => markAll.mutate(),
  };
}
