import type { Tone } from "@/types/dashboard";

export type NotificationKind = "flag" | "rate" | "signup" | "chat" | "margin" | "wallet" | "failed" | "domain" | "device";

export type MerchantNotification = {
  id: string;
  kind: NotificationKind;
  tone: Tone;
  title: string;
  body: string;
  when: string;
  href: string;
  unread?: boolean;
};

export type NotificationGroup = { label: string; items: readonly MerchantNotification[] };

export const NOTIFICATION_COPY = {
  empty: { title: "You’re all caught up", body: "New notifications show up here." },
} as const;
