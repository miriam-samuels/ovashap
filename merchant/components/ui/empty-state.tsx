"use client";

import type { Icon } from "@phosphor-icons/react";
import { useIsFetching } from "@tanstack/react-query";
import { IconTile } from "@/components/ui/icon-tile";
import { SkeletonRows } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";

const sizes = {
  md: { box: "gap-1 py-10", lead: "mb-3", title: "text-label-md", body: "max-w-80" },
  lg: { box: "gap-1 py-10", lead: "mb-4", title: "text-label-lg", body: "max-w-80" },
  xl: { box: "gap-3 py-20", lead: "mb-4.5", title: "text-heading-xs", body: "max-w-120" },
} as const;

export function EmptyState({
  icon,
  art,
  title,
  action,
  size,
  children,
  className,
}: {
  icon?: Icon;
  art?: React.ReactNode;
  title: string;
  action?: React.ReactNode;
  size?: keyof typeof sizes;
  children?: React.ReactNode;
  className?: string;
}) {
  const firstLoads = useIsFetching({ predicate: (query) => query.state.data === undefined });
  const style = sizes[size ?? (art ? "lg" : "md")];
  if (firstLoads > 0) return <SkeletonRows rows={3} className={cn("w-full", className)} />;
  const lead = art ?? (icon ? <IconTile icon={icon} tone="neutral" size="md" /> : null);
  return (
    <div className={cn("flex flex-1 flex-col items-center justify-center px-4 text-center", style.box, className)}>
      {lead ? <div className={style.lead}>{lead}</div> : null}
      <p className={cn(style.title, "font-semibold text-text-strong")}>{title}</p>
      {children ? <p className={cn("text-paragraph-sm text-text-sub", style.body)}>{children}</p> : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
