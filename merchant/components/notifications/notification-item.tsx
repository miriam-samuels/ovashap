"use client";

import type { Icon } from "@phosphor-icons/react";
import { ChartLineUp, ChatCircleDots, Flag, Globe, Prohibit, ShieldCheck, TrendUp, UserPlus, Vault } from "@phosphor-icons/react";
import Link from "next/link";
import { IconTile } from "@/components/ui/icon-tile";
import type { MerchantNotification, NotificationKind } from "@/content/notifications";
import { cn } from "@/lib/cn";

const ICONS: Record<NotificationKind, Icon> = {
  flag: Flag,
  rate: ChartLineUp,
  signup: UserPlus,
  chat: ChatCircleDots,
  margin: TrendUp,
  wallet: Vault,
  failed: Prohibit,
  domain: Globe,
  device: ShieldCheck,
};

const sizes = {
  md: { row: "gap-4 p-4", tile: "md", title: "text-label-md", body: "text-paragraph-sm", timeBeside: true },
  sm: { row: "gap-3 p-3", tile: "sm", title: "text-label-sm", body: "text-caption-md", timeBeside: false },
} as const;

function Dot() {
  return (
    <span className="size-2 shrink-0 rounded-full bg-primary-base">
      <span className="sr-only">Unread</span>
    </span>
  );
}

export function NotificationItem({
  item,
  unread,
  onOpen,
  size = "md",
}: {
  item: MerchantNotification;
  unread: boolean;
  onOpen: () => void;
  size?: keyof typeof sizes;
}) {
  const style = sizes[size];
  const time = <span className="shrink-0 text-caption-md font-medium whitespace-nowrap text-text-soft">{item.when}</span>;
  return (
    <Link
      href={item.href}
      onClick={onOpen}
      className={cn(
        "flex items-start rounded-xl outline-none transition-[background-color,opacity] hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base",
        style.row,
        !unread && "opacity-55 hover:opacity-100",
      )}
    >
      <IconTile icon={ICONS[item.kind]} tone={item.tone} size={style.tile} />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-2">
          <span className={cn("min-w-0 flex-1 font-semibold text-text-strong", style.title)}>{item.title}</span>
          {style.timeBeside ? time : null}
          {unread ? <Dot /> : null}
        </span>
        <span className={cn("text-text-sub", style.body)}>{item.body}</span>
        {style.timeBeside ? null : <span className="text-caption-sm font-medium text-text-soft">{item.when}</span>}
      </span>
    </Link>
  );
}
