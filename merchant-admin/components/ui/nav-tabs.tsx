"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { CountPill } from "@/components/ui/count-pill";
import { cn } from "@/lib/cn";

const variants = {
  primary: {
    track: "gap-1",
    tab: "px-4 py-2 text-label-sm font-semibold",
    current: "bg-primary-base text-text-inverse",
    idle: "text-text-sub hover:text-text-strong",
  },
  segmented: {
    track: "",
    tab: "h-8 px-3 text-label-md",
    current: "bg-bg-default font-semibold text-text-strong shadow-xs",
    idle: "font-medium text-text-sub hover:text-text-strong",
  },
} as const;

const tracks = { surface: "bg-bg-surface", raised: "bg-bg-default shadow-xs", layer: "bg-bg-layer" } as const;

export type NavTab = {
  href: string;
  label: string;
  exact?: boolean;
  count?: number;
};

export function NavTabs({
  tabs,
  label,
  variant = "primary",
  track = "surface",
  className,
}: {
  tabs: readonly NavTab[];
  label: string;
  variant?: keyof typeof variants;
  track?: keyof typeof tracks;
  className?: string;
}) {
  const style = variants[variant];
  const pathname = usePathname();
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    const current = list?.querySelector<HTMLElement>("[aria-current=page]");
    if (!list || !current) return;
    const track = list.getBoundingClientRect();
    const tab = current.getBoundingClientRect();
    if (tab.left >= track.left && tab.right <= track.right) return;
    list.scrollLeft += tab.left - track.left - parseFloat(getComputedStyle(list).paddingLeft);
  }, [pathname]);

  return (
    <nav aria-label={label} className={cn("flex max-w-full", className)}>
      <ul ref={listRef} className={cn("flex max-w-full items-center overflow-x-auto rounded-full p-1 [scrollbar-width:none]", tracks[track], style.track)}>
        {tabs.map((tab) => {
          const current = tab.exact ? pathname === tab.href : pathname.startsWith(tab.href);
          return (
            <li key={tab.href} className="shrink-0">
              <Link
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-full whitespace-nowrap",
                  "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                  style.tab,
                  current ? style.current : style.idle,
                )}
              >
                {tab.label}
                {tab.count !== undefined ? (
                  <CountPill
                    count={tab.count}
                    className={cn(current && "bg-opacity-white-2 text-text-inverse")}
                  />
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
