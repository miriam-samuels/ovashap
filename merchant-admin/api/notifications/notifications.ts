"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { MARK_ALL_NOTIFICATIONS_READ_MUTATION, MARK_NOTIFICATION_READ_MUTATION, MY_NOTIFICATIONS_QUERY } from "./document";
import { ROUTES } from "@/constants/routes";
import type { AdminNotification } from "@/content/notifications";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import type { APIError } from "@/types/api";

const POLL_MS = 30_000;

type ApiNotification = { id: string; kind: string; title: string; body: string; readAt: string | null; createdAt: string };
type ApiPage = { nodes: ApiNotification[]; unreadCount: number };

const KINDS: Record<string, Pick<AdminNotification, "kind" | "tone" | "href">> = {
  ACCOUNT_STATUS: { kind: "store", tone: "primary", href: ROUTES.merchants.all },
  NEW_CUSTOMER: { kind: "store", tone: "primary", href: ROUTES.customers.all },
  CHAT_OPENED: { kind: "chat", tone: "primary", href: ROUTES.supportChats },
  CHAT_MESSAGE: { kind: "chat", tone: "primary", href: ROUTES.supportChats },
  CHAT_ESCALATION: { kind: "chat", tone: "warning", href: ROUTES.supportChats },
  RATE_CHANGED: { kind: "bank", tone: "warning", href: ROUTES.rates },
  WALLET_MOVEMENT: { kind: "bank", tone: "neutral", href: ROUTES.subAccounts },
  SALE_FAILED: { kind: "prohibit", tone: "error", href: ROUTES.exceptions },
  SALE_STATUS: { kind: "bank", tone: "primary", href: ROUTES.transactions },
  DEPOSIT_STATUS: { kind: "warning", tone: "warning", href: ROUTES.transactions },
  WITHDRAWAL_STATUS: { kind: "prohibit", tone: "primary", href: ROUTES.transactions },
  DOMAIN_STATUS: { kind: "globe", tone: "warning", href: ROUTES.merchants.all },
  KYB_STATUS: { kind: "shield", tone: "primary", href: ROUTES.verifications },
  SECURITY: { kind: "shield", tone: "warning", href: ROUTES.settings },
  RECONCILIATION: { kind: "recon", tone: "error", href: ROUTES.reconciliation },
};
const OTHER = { kind: "shield", tone: "neutral" } as const;

function when(iso: string) {
  if (daysAgo(iso) > 0) return `${relativeDay(iso)}, ${clockTime(iso)}`;
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours} ${hours === 1 ? "hr" : "hrs"} ago`;
}

const toItem = (n: ApiNotification): AdminNotification => ({
  id: n.id,
  title: n.title,
  body: n.body,
  when: when(n.createdAt),
  unread: !n.readAt,
  ...(KINDS[n.kind] ?? OTHER),
});

export type NotificationGroup = { label: string; items: AdminNotification[] };

function group(nodes: readonly ApiNotification[]): NotificationGroup[] {
  const groups: NotificationGroup[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const n of nodes) groups[Math.min(daysAgo(n.createdAt), 2)].items.push(toItem(n));
  return groups.filter((g) => g.items.length > 0);
}

export const useNotifications = () =>
  useQuery<ApiPage, APIError, { groups: NotificationGroup[]; unreadCount: number }>({
    queryKey: ["notifications"],
    queryFn: async () => (await fetcher<{ myNotifications: ApiPage }>(MY_NOTIFICATIONS_QUERY, { first: 50 })).myNotifications,
    select: (page) => ({ groups: group(page.nodes), unreadCount: page.unreadCount }),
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
