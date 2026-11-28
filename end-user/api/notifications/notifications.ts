"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  MARK_ALL_NOTIFICATIONS_READ_MUTATION,
  MARK_NOTIFICATION_READ_MUTATION,
  MY_NOTIFICATION_PREFERENCES_QUERY,
  MY_NOTIFICATIONS_QUERY,
  UPDATE_NOTIFICATION_PREFERENCES_MUTATION,
} from "./document";
import { ROUTES } from "@/constants/routes";
import type { Notice, NoticeGroup, NoticeIcon } from "@/content/notifications";
import type { APIError } from "@/types/api";
import type { Tone } from "@/types/dashboard";

const POLL_MS = 30_000;

type ApiNotification = { id: string; kind: string; title: string; body: string; readAt: string | null; createdAt: string };
type ApiNotificationPage = { nodes: ApiNotification[]; unreadCount: number };

const KINDS: Record<string, { icon: NoticeIcon; tone: Tone; cta: string; href: string }> = {
  ACCOUNT_STATUS: { icon: "approved", tone: "success", cta: "Go to home", href: ROUTES.home },
  CHAT_OPENED: { icon: "chat", tone: "primary", cta: "Open chats", href: ROUTES.chats },
  CHAT_MESSAGE: { icon: "chat", tone: "primary", cta: "Open chats", href: ROUTES.chats },
  RATE_CHANGED: { icon: "sale", tone: "warning", cta: "See rates", href: ROUTES.home },
  SALE_FAILED: { icon: "failed", tone: "error", cta: "View activity", href: ROUTES.activity },
  SALE_STATUS: { icon: "sale", tone: "primary", cta: "View activity", href: ROUTES.activity },
  DEPOSIT_STATUS: { icon: "deposit", tone: "success", cta: "View activity", href: ROUTES.activity },
  WITHDRAWAL_STATUS: { icon: "withdrawal", tone: "primary", cta: "View activity", href: ROUTES.activity },
  SECURITY: { icon: "security", tone: "warning", cta: "Review security", href: ROUTES.security },
};
const OTHER = { icon: "security", tone: "neutral", cta: "Go to home", href: ROUTES.home } as const;

const DAY_MS = 86_400_000;
const localDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
const daysAgo = (iso: string) => Math.round((localDay(new Date()) - localDay(new Date(iso))) / DAY_MS);
const GROUPS: readonly NoticeGroup[] = ["Today", "Yesterday"];

const clock = (date: Date) => date.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const dayMonth = (date: Date) => date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function ago(iso: string) {
  const date = new Date(iso);
  const minutes = Math.floor((Date.now() - date.getTime()) / 60_000);
  if (daysAgo(iso) > 0) return `${dayMonth(date)}, ${clock(date)}`;
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
}

const toNotice = (n: ApiNotification): Notice => {
  const date = new Date(n.createdAt);
  return {
    id: n.id,
    group: GROUPS[daysAgo(n.createdAt)] ?? "Earlier",
    title: n.title,
    time: ago(n.createdAt),
    when: `${date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}, ${clock(date)}`,
    line: n.body,
    body: n.body,
    unread: !n.readAt,
    details: [],
    ...(KINDS[n.kind] ?? OTHER),
  };
};

export const useMyNotifications = () =>
  useQuery<ApiNotificationPage, APIError, { notices: Notice[]; unreadCount: number }>({
    queryKey: ["notifications"],
    queryFn: async () => (await fetcher<{ myNotifications: ApiNotificationPage }>(MY_NOTIFICATIONS_QUERY, { first: 50 })).myNotifications,
    select: (page) => ({ notices: page.nodes.map(toNotice), unreadCount: page.unreadCount }),
    refetchInterval: POLL_MS,
  });

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, string>({
    mutationFn: async (id) => {
      await fetcher(MARK_NOTIFICATION_READ_MUTATION, { id });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, void>({
    mutationFn: async () => {
      await fetcher(MARK_ALL_NOTIFICATIONS_READ_MUTATION);
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });
};

export type NotificationPreference = { kind: string; emailEnabled: boolean; locked: boolean };

export const useNotificationPreferences = () =>
  useQuery<NotificationPreference[], APIError>({
    queryKey: ["notificationPreferences"],
    queryFn: async () =>
      (await fetcher<{ myNotificationPreferences: NotificationPreference[] }>(MY_NOTIFICATION_PREFERENCES_QUERY)).myNotificationPreferences,
  });

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();
  return useMutation<NotificationPreference[], APIError, { kind: string; emailEnabled: boolean }[]>({
    mutationFn: async (input) =>
      (await fetcher<{ updateNotificationPreferences: NotificationPreference[] }>(UPDATE_NOTIFICATION_PREFERENCES_MUTATION, { input }))
        .updateNotificationPreferences,
    onSuccess: (preferences) => queryClient.setQueryData(["notificationPreferences"], preferences),
  });
};
