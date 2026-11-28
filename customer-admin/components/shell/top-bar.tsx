"use client";

import { CaretDown, TextAlignJustify } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { useState } from "react";
import { OvashapLogo } from "@/components/brand/brand";
import { SignOutDialog } from "@/components/shell/sign-out-dialog";
import { useSidebar } from "@/components/shell/sidebar-context";
import { ThemeSwitch } from "@/components/shell/theme-switch";
import {
  consoleMenuContent,
  consoleMenuItem,
} from "@/components/ui/console-menu";
import { LogoutIcon, NotificationIcon, UserIcon } from "@/components/ui/iconly";
import { ROUTES } from "@/constants/routes";
import { CURRENT_ADMIN } from "@/content/navigation";
import { cn } from "@/lib/cn";

export function TopBar({ unread = true }: { unread?: boolean }) {
  const { collapsed, open, toggle } = useSidebar();
  const [signingOut, setSigningOut] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 bg-shell-bg pr-4 pl-4 sm:pr-6">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={toggle}
          aria-label={open || !collapsed ? "Hide menu" : "Show menu"}
          aria-expanded={open}
          className="grid size-10 place-items-center rounded-full text-shell-text-strong outline-none transition-colors hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-secondary-base"
        >
          <TextAlignJustify aria-hidden className="size-6" />
        </button>
        <Link
          href={ROUTES.dashboard}
          aria-label="Dashboard"
          className="rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-secondary-base lg:hidden"
        >
          <OvashapLogo />
        </Link>
      </div>

      <div className="flex items-center gap-3 sm:gap-4">
        <ThemeSwitch tone="shell" className="max-sm:hidden" />
        <Link
          href={ROUTES.notifications}
          aria-label={unread ? "Notifications, unread" : "Notifications"}
          className="relative grid size-10 shrink-0 place-items-center rounded-full bg-secondary-base/10 text-secondary-base outline-none transition-colors hover:bg-secondary-base/20 focus-visible:ring-2 focus-visible:ring-secondary-base"
        >
          <NotificationIcon aria-hidden className="size-6" />
          {unread ? (
            <span
              aria-hidden
              className="absolute top-2 left-6.5 size-2 rounded-full bg-pink-base"
            />
          ) : null}
        </Link>

        <DropdownMenu.Root modal={false}>
          <DropdownMenu.Trigger
            aria-label={`Profile menu, ${CURRENT_ADMIN.name}`}
            className="group flex items-center gap-1.5 rounded-full outline-none focus-visible:ring-2 focus-visible:ring-secondary-base"
          >
            <span className="grid size-10 place-items-center rounded-full bg-pink-faint text-caption-main font-semibold text-text-inverse">
              {CURRENT_ADMIN.initials}
            </span>
            <CaretDown
              aria-hidden
              className="size-3 text-shell-text-strong transition-transform group-data-[state=open]:rotate-180"
            />
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal>
            <DropdownMenu.Content
              align="end"
              sideOffset={8}
              collisionPadding={16}
              className={cn(consoleMenuContent, "w-55")}
            >
              <div className="flex flex-col px-3 pt-1.5 pb-2">
                <span className="truncate text-caption-main font-semibold text-text-strong">
                  {CURRENT_ADMIN.name}
                </span>
                <span className="truncate text-caption-xs text-text-sub">
                  {CURRENT_ADMIN.role}
                </span>
              </div>
              <DropdownMenu.Item
                className={consoleMenuItem()}
                onSelect={() => router.push(ROUTES.profile())}
              >
                <UserIcon aria-hidden className="size-4 shrink-0" />
                Profile
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className={consoleMenuItem("danger")}
                onSelect={() => setSigningOut(true)}
              >
                <LogoutIcon aria-hidden className="size-4 shrink-0" />
                Log out
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </header>
  );
}
