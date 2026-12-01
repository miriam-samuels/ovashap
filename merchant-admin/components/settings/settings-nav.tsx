"use client";

import { Bell, Envelope, LinkSimple, Sliders, User } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Card } from "@/components/ui/card";
import { ROUTES } from "@/constants/routes";
import { SETTINGS_TABS, type SettingsTabSlug } from "@/content/settings";
import { cn } from "@/lib/cn";

const ICONS: Record<SettingsTabSlug, Icon> = {
  "": LinkSimple,
  defaults: Sliders,
  alerts: Bell,
  "email-sender": Envelope,
  security: User,
};

export function SettingsNav() {
  const pathname = usePathname();
  return (
    <Card asChild className="gap-1 p-3">
      <nav aria-label="Settings">
        {SETTINGS_TABS.filter((tab) => !tab.hidden).map((tab) => {
          const href = ROUTES.settingsTab(tab.slug);
          const current = pathname === href;
          const TabIcon = ICONS[tab.slug];
          return (
            <Link
              key={tab.slug}
              href={href}
              aria-current={current ? "page" : undefined}
              className={cn(
                "flex h-10 items-center gap-2.5 rounded-xl px-3 text-label-sm transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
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
  );
}
