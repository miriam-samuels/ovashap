import type { Tone } from "@/types/dashboard";

export type NotificationKind = "bank" | "chat" | "warning" | "prohibit" | "store" | "recon" | "globe" | "shield";

export type AdminNotification = {
  id: string;
  title: string;
  body: string;
  when: string;
  kind: NotificationKind;
  tone: Tone;
  unread?: boolean;
  href?: string;
};
