import { ArrowDown, ArrowUpRight, HandCoins } from "@phosphor-icons/react/ssr";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { type Activity, listStatus, STATUS_SOLID, STATUS_TONES } from "@/content/wallet";
import { activityDay, describeActivity } from "@/lib/activity";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

export const ACTIVITY_TILES: Record<Activity["kind"], { icon: Icon; tone: Tone }> = {
  sale: { icon: HandCoins, tone: "primary" },
  deposit: { icon: ArrowDown, tone: "success" },
  withdrawal: { icon: ArrowUpRight, tone: "secondary" },
};

const densities = {
  roomy: { list: "gap-1 py-1", line: "after:-bottom-0.5 last:after:hidden", trailing: "gap-0.5", badge: "sm" },
  tight: { list: "", line: "after:bottom-0", trailing: "gap-1", badge: "xs" },
} as const;

export function ActivityList({
  items,
  density = "roomy",
  stamp = "day",
}: {
  items: readonly Activity[];
  density?: keyof typeof densities;
  stamp?: "day" | "time";
}) {
  const look = densities[density];
  return (
    <ul className={cn("flex flex-col", look.list)}>
      {items.map((item) => {
        const { title, where, value } = describeActivity(item);
        const tile = ACTIVITY_TILES[item.kind];
        const status = listStatus(item);
        return (
          <li
            key={item.id}
            className={cn("relative after:absolute after:inset-x-0 after:h-px after:bg-stroke-soft", look.line)}
          >
            <Link href={ROUTES.activityItem(item.id)} className="flex items-center gap-3 py-3 outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
              <IconTile icon={tile.icon} tone={tile.tone} size="md" />
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-label-sm font-medium text-text-strong">{title}</span>
                <span className="truncate text-caption-md text-text-soft">
                  {stamp === "time" ? item.time : activityDay(item.date, item.time)} · {where}
                </span>
              </span>
              <span className={cn("flex shrink-0 flex-col items-end", look.trailing)}>
                <span className="text-label-sm font-semibold text-text-strong">{value}</span>
                <Badge tone={STATUS_TONES[status]} variant={STATUS_SOLID.includes(status) ? "solid" : "soft"} size={look.badge}>
                  {status}
                </Badge>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function SectionHeader({ title, href, action = "View all" }: { title: string; href?: string; action?: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-label-lg font-semibold text-text-strong">{title}</h2>
      {href ? (
        <Link href={href} className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline">
          {action}
        </Link>
      ) : null}
    </div>
  );
}
