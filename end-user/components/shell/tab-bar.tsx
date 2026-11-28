"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { isActiveRoute } from "@/constants/routes";
import { TABS } from "@/content/navigation";
import { cn } from "@/lib/cn";

export function TabBar() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Main"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-40 mx-auto flex max-w-110 px-8 pt-2 pb-[max(--spacing(8),env(safe-area-inset-bottom))]"
    >
      <div className="pointer-events-auto flex flex-1 overflow-hidden rounded-full border border-stroke-soft bg-tab-bar px-3 pt-3 shadow-tab-bar backdrop-blur-xs">
        {TABS.map((tab) => {
          const active = [tab.href, ...(tab.also ?? [])].some((href) => isActiveRoute(pathname, href));
          return (
            <Link
              key={tab.href}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className="group relative flex flex-1 flex-col items-center gap-1 outline-none"
            >
              {active ? <span aria-hidden className="absolute -top-3 left-1/2 size-5 -translate-x-1/2 rounded-full bg-primary-base blur-md" /> : null}
              <span
                className={cn(
                  "relative grid h-7 w-10 place-items-center rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-primary-base",
                  active ? "bg-primary-base text-text-inverse" : "text-shell-text group-hover:text-text-strong",
                )}
              >
                <tab.icon aria-hidden weight={tab.weight} className="size-5.5" />
              </span>
              <span className={cn("text-label-xs font-semibold", active ? "text-primary-base" : "text-shell-text")}>{tab.label}</span>
              <span aria-hidden className={cn("h-0.75 w-5 rounded-full bg-primary-base", !active && "opacity-0")} />
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

export const TAB_BAR_CLEARANCE = "pb-30";
