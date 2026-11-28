import type { Icon } from "@phosphor-icons/react";
import { ArrowRight, CaretRight, TrendDown, TrendUp } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

export type StatTrend = "up" | "down" | "flat";
export type StatDelta = { value: string; trend: StatTrend; caption?: string };

const trends = {
  up: { pill: "bg-success-mute text-success-dark", icon: TrendUp },
  down: { pill: "bg-error-mute text-error-base", icon: TrendDown },
  flat: { pill: "bg-bg-layer text-text-sub", icon: ArrowRight },
} as const;

const layouts = {
  inline: {
    body: "gap-3.5 p-5",
    head: "flex items-center gap-2.5",
    label: "min-w-0 flex-1",
    caret: "",
    value: "text-heading-md",
  },
  responsive: {
    body: "gap-2.5 p-4 @stat-wide:gap-3.5 @stat-wide:p-5",
    head: "grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-2.5 gap-y-2.5",
    label: "col-span-3 row-start-2 @stat-wide:col-span-1 @stat-wide:col-start-2 @stat-wide:row-start-1",
    caret: "col-start-3 row-start-1",
    value: "text-heading-xs @stat-wide:text-heading-md",
  },
} as const;

export function StatCard({
  label,
  value,
  icon,
  tone = "primary",
  caption,
  delta,
  href,
  layout = "inline",
  className,
}: {
  label: string;
  value: string;
  icon: Icon;
  tone?: Tone;
  caption?: string;
  delta?: StatDelta;
  href?: string;
  layout?: keyof typeof layouts;
  className?: string;
}) {
  const styles = layouts[layout];
  const card = (
    <Card radius="2xl" className={cn("@container h-full", href && "transition-colors group-hover:bg-bg-surface", !href && className)}>
      <div className={cn("flex flex-1 flex-col", styles.body)}>
        <div className={styles.head}>
          <IconTile icon={icon} tone={tone} size="sm" />
          <p className={cn("text-label-sm font-medium text-text-sub", styles.label)}>{label}</p>
          {href ? <CaretRight aria-hidden className={cn("size-5 text-text-soft", styles.caret)} /> : null}
        </div>
        <p className={cn("font-semibold whitespace-nowrap text-text-strong", styles.value)}>{value}</p>
        {delta ? <Delta delta={delta} /> : null}
        {caption ? <p className="text-caption-md text-text-soft">{caption}</p> : null}
      </div>
    </Card>
  );
  if (!href) return card;
  return (
    <Link
      href={href}
      className={cn("group block rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-primary-base", className)}
    >
      {card}
    </Link>
  );
}

function Delta({ delta }: { delta: StatDelta }) {
  const { pill, icon: TrendIcon } = trends[delta.trend];
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
      <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-label-xs font-semibold", pill)}>
        <TrendIcon aria-hidden className="size-3.5" />
        {delta.value}
      </span>
      {delta.caption ? <span className="text-caption-md text-text-soft">{delta.caption}</span> : null}
    </div>
  );
}
