import type { Tone } from "@/types/dashboard";

export type NoticeGroup = "Today" | "Yesterday" | "Earlier";
export const NOTICE_GROUPS: readonly NoticeGroup[] = ["Today", "Yesterday", "Earlier"];

export type NoticeIcon = "sale" | "chat" | "deposit" | "failed" | "security" | "withdrawal" | "approved";

export type Notice = {
  id: string;
  group: NoticeGroup;
  title: string;
  time: string;
  when: string;
  line: string;
  body: string;
  tone: Tone;
  icon: NoticeIcon;
  unread: boolean;
  details: readonly (readonly [string, string])[];
  cta: string;
  href: string;
};
