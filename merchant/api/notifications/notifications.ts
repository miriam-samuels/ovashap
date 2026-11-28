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
import type { MerchantNotification, NotificationGroup } from "@/content/notifications";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";
import type { Tone } from "@/types/dashboard";

const POLL_MS = 30_000;

type ApiNotification = { id: string; kind: string; title: string; body: string; readAt: string | null; createdAt: string };
type ApiNotificationPage = { nodes: ApiNotification[]; unreadCount: number };

const KINDS: Record<string, { kind: MerchantNotification["kind"]; tone: Tone; href: string }> = {
  ACCOUNT_STATUS: { kind: "device", tone: "primary", href: ROUTES.dashboard },
  NEW_CUSTOMER: { kind: "signup", tone: "primary", href: ROUTES.pendingCustomers },
  CHAT_OPENED: { kind: "flag", tone: "error", href: ROUTES.chats },
  CHAT_MESSAGE: { kind: "chat", tone: "primary", href: ROUTES.chats },
  CHAT_ESCALATION: { kind: "flag", tone: "warning", href: ROUTES.chats },
  RATE_CHANGED: { kind: "rate", tone: "warning", href: ROUTES.rates },
  WALLET_MOVEMENT: { kind: "wallet", tone: "neutral", href: ROUTES.subAccounts },
  MARGIN_EARNED: { kind: "margin", tone: "success", href: ROUTES.earnings },
  SALE_FAILED: { kind: "failed", tone: "error", href: ROUTES.transactions },
  SALE_STATUS: { kind: "wallet", tone: "primary", href: ROUTES.transactions },
  DEPOSIT_STATUS: { kind: "wallet", tone: "success", href: ROUTES.transactions },
  WITHDRAWAL_STATUS: { kind: "wallet", tone: "primary", href: ROUTES.transactions },
  DOMAIN_STATUS: { kind: "domain", tone: "warning", href: ROUTES.storefront.webAddress },
  KYB_STATUS: { kind: "device", tone: "primary", href: ROUTES.settings.verification },
  SECURITY: { kind: "device", tone: "warning", href: ROUTES.settings.security },
  RECONCILIATION: { kind: "wallet", tone: "neutral", href: ROUTES.transactions },
};
const OTHER = { kind: "device", tone: "neutral", href: ROUTES.dashboard } as const;

function when(iso: string) {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (daysAgo(iso) === 0) {
    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes} min ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
  }
  return `${relativeDay(iso)}, ${clockTime(iso)}`;
}

const toItem = (n: ApiNotification): MerchantNotification => ({
  id: n.id,
  ...(KINDS[n.kind] ?? OTHER),
  title: n.title,
  body: n.body,
  when: when(n.createdAt),
  unread: !n.readAt,
});

function group(items: readonly (MerchantNotification & { days: number })[]): NotificationGroup[] {
  const groups: NotificationGroup[] = [
    { label: "Today", items: items.filter((i) => i.days === 0) },
    { label: "Yesterday", items: items.filter((i) => i.days === 1) },
    { label: "Earlier", items: items.filter((i) => i.days > 1) },
  ];
  return groups.filter((g) => g.items.length > 0);
}

const fetchNotifications = async () =>
  (await fetcher<{ myNotifications: ApiNotificationPage }>(MY_NOTIFICATIONS_QUERY, { first: 50 })).myNotifications;

export const useMyNotifications = () => {
  return useQuery<ApiNotificationPage, APIError, { groups: NotificationGroup[]; latest: MerchantNotification[]; unreadCount: number }>({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
    select: (page) => {
      const items = page.nodes.map((n) => ({ ...toItem(n), days: daysAgo(n.createdAt) }));
      return { groups: group(items), latest: items.slice(0, 5), unreadCount: page.unreadCount };
    },
    refetchInterval: POLL_MS,
  });
};

export const useLatestUnread = (kind: string) =>
  useQuery<ApiNotificationPage, APIError, ApiNotification | null>({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
    select: (page) => page.nodes.find((n) => n.kind === kind && !n.readAt) ?? null,
    refetchInterval: POLL_MS,
  }).data ?? null;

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

export const useNotificationPreferences = () => {
  return useQuery<NotificationPreference[], APIError>({
    queryKey: ["notificationPreferences"],
    queryFn: async () => {
      const data = await fetcher<{ myNotificationPreferences: NotificationPreference[] }>(MY_NOTIFICATION_PREFERENCES_QUERY);
      return data.myNotificationPreferences;
    },
  });
};

export const useUpdateNotificationPreferences = () => {
  const queryClient = useQueryClient();
  return useMutation<NotificationPreference[], APIError, { kind: string; emailEnabled: boolean }[]>({
    mutationFn: async (input) => {
      const data = await fetcher<{ updateNotificationPreferences: NotificationPreference[] }>(UPDATE_NOTIFICATION_PREFERENCES_MUTATION, { input });
      return data.updateNotificationPreferences;
    },
    onSuccess: (preferences) => queryClient.setQueryData(["notificationPreferences"], preferences),
  });
};
