"use client";

import { Bell } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { useNotifications } from "@/api/notifications/notifications";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";

const tones = {
  shell: {
    button: "text-shell-text-strong hover:bg-shell-layer",
    dot: "top-1.75 left-6.75",
  },
  default: {
    button: "bg-bg-layer text-text-strong hover:bg-bg-subtle",
    dot: "top-2 left-6.5",
  },
} as const;

export function NotificationsButton({ tone = "default" }: { tone?: keyof typeof tones }) {
  const unread = (useNotifications().data?.unreadCount ?? 0) > 0;
  return (
    <Link
      href={ROUTES.notifications}
      aria-label={unread ? "Notifications, unread" : "Notifications"}
      className={cn(
        "relative grid size-10 shrink-0 place-items-center rounded-full transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-primary-base",
        tones[tone].button,
      )}
    >
      <Bell aria-hidden className="size-6" />
      {unread ? (
        <span
          aria-hidden
          className={cn("absolute size-2 rounded-full bg-error-base", tones[tone].dot)}
        />
      ) : null}
    </Link>
  );
}
