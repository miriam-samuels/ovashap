"use client";

import { Bell, Buildings, SealCheck, ShieldCheck, UserCheck } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { NavTabs } from "@/components/ui/nav-tabs";
import { isActiveRoute } from "@/constants/routes";
import { SETTINGS_TABS, type SettingsTabKey } from "@/content/settings";
import { cn } from "@/lib/cn";

const ICONS: Record<SettingsTabKey, Icon> = {
  profile: Buildings,
  verification: SealCheck,
  approvals: UserCheck,
  security: ShieldCheck,
  notifications: Bell,
};

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <>
      <NavTabs tabs={SETTINGS_TABS} label="Settings" variant="segmented" track="layer" className="@4xl:hidden" />
      <Card asChild className="hidden gap-1 p-3 @4xl:flex">
        <nav aria-label="Settings">
          {SETTINGS_TABS.map((tab) => {
            const current = isActiveRoute(pathname, tab.href);
            const TabIcon = ICONS[tab.key];
            return (
              <Link
                key={tab.key}
                href={tab.href}
                aria-current={current ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-label-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                  current ? "bg-primary-mute font-semibold text-primary-dark" : "font-medium text-text-sub hover:bg-bg-surface",
                )}
              >
                <TabIcon aria-hidden className={cn("size-5 shrink-0", current && "text-primary-base")} />
                {tab.label}
              </Link>
            );
          })}
        </nav>
      </Card>
    </>
  );
}
