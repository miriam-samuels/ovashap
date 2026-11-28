"use client";

import { CaretRight, Copy, DotsThreeOutline, QrCode, SignOut } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Dialog } from "radix-ui";
import { CopyStoreLink } from "@/components/shell/copy-store-link";
import { TAB_BAR_CLEARANCE } from "@/components/shell/tab-bar-clearance";
import { SignOutDialog } from "@/components/shell/sign-out-dialog";
import { ThemeSwitch } from "@/components/shell/theme-switch";
import { Button } from "@/components/ui/button";
import { CountPill } from "@/components/ui/count-pill";
import { IconTile } from "@/components/ui/icon-tile";
import { isActiveRoute } from "@/constants/routes";
import { MORE_ITEMS, TAB_ITEMS } from "@/content/navigation";
import { cn } from "@/lib/cn";
import { StoreAddress } from "@/components/storefront/storefront-store";

export function MobileNav() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const inMore = !TAB_ITEMS.some((item) => isActiveRoute(pathname, item.href));

  return (
    <>
      <Dialog.Root open={moreOpen} onOpenChange={setMoreOpen}>
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-50 flex border-t border-stroke-soft bg-bg-default px-3 pt-2.5 pb-[max(--spacing(6),env(safe-area-inset-bottom))] lg:hidden"
        >
          {TAB_ITEMS.map((item) => {
            const active = !moreOpen && isActiveRoute(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={tabClasses}
              >
                <TabContent label={item.label} icon={item.icon} active={active} />
              </Link>
            );
          })}
          <Dialog.Trigger className={tabClasses}>
            <TabContent label="More" icon={DotsThreeOutline} active={moreOpen || inMore} />
          </Dialog.Trigger>
        </nav>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-overlay lg:hidden" />
          <Dialog.Content
            className={cn(
              "fixed inset-x-0 bottom-0 z-40 flex max-h-[calc(100dvh_-_--spacing(6))] flex-col gap-1 overflow-y-auto overscroll-contain",
              "rounded-t-3xl bg-bg-default px-4 pt-3 outline-none lg:hidden",
              TAB_BAR_CLEARANCE,
            )}
          >
            <div aria-hidden className="flex justify-center pb-2">
              <span className="h-1 w-10 rounded-full bg-bg-subtle" />
            </div>
            <Dialog.Title className="p-1 text-heading-xs font-semibold text-text-strong">
              More
            </Dialog.Title>
            <Dialog.Description className="sr-only">
              Other sections of your portal
            </Dialog.Description>

            <ul className="flex flex-col gap-1">
              {MORE_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    aria-current={isActiveRoute(pathname, item.href) ? "page" : undefined}
                    className="flex items-center gap-3 rounded-xl px-1 py-2 transition-colors outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base"
                  >
                    <IconTile icon={item.icon} tone="primary" size="md" />
                    <span className="min-w-0 flex-1 text-label-md font-medium text-text-strong">
                      {item.label}
                    </span>
                    {item.count ? <CountPill count={item.count} /> : null}
                    <CaretRight aria-hidden className="size-4.5 shrink-0 text-text-soft" />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="h-px shrink-0 bg-stroke-soft" />

            <div className="flex items-center gap-3 px-1 py-2">
              <span className="min-w-0 flex-1 text-label-md font-medium text-text-strong">
                Appearance
              </span>
              <ThemeSwitch />
            </div>

            <CopyStoreLink>
              {(copy) => (
                <div className="flex items-center gap-3 rounded-xl bg-primary-mute p-3">
                  <IconTile icon={QrCode} tone="primary" size="md" />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="truncate text-label-md font-semibold text-text-strong">Share your storefront</span>
                    <span className="truncate text-caption-md text-text-sub"><StoreAddress /></span>
                  </span>
                  <Button size="sm" leadingIcon={Copy} onClick={copy}>
                    Copy link
                  </Button>
                </div>
              )}
            </CopyStoreLink>

            <div className="flex px-1 pt-3 pb-1">
              <Button
                hierarchy="tertiary-destructive"
                size="sm"
                leadingIcon={SignOut}
                onClick={() => {
                  setMoreOpen(false);
                  setSigningOut(true);
                }}
              >
                Sign out
              </Button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </>
  );
}

const tabClasses = cn(
  "flex min-w-0 flex-1 flex-col items-center gap-1 rounded-lg outline-none",
  "focus-visible:ring-2 focus-visible:ring-primary-base",
);

function TabContent({
  label,
  icon: TabIcon,
  active,
}: {
  label: string;
  icon: Icon;
  active: boolean;
}) {
  return (
    <>
      <span
        className={cn(
          "grid h-7 w-10 place-items-center rounded-full",
          active ? "text-primary-base" : "text-text-soft",
        )}
      >
        <TabIcon
          aria-hidden
          weight="fill"
          className="size-5.5"
        />
      </span>
      <span
        className={cn(
          "max-w-full truncate text-label-2xs",
          active ? "font-semibold text-primary-base" : "font-medium text-text-soft",
        )}
      >
        {label}
      </span>
      <span
        aria-hidden
        className={cn("h-0.75 w-5 rounded-full bg-primary-base", !active && "opacity-0")}
      />
    </>
  );
}
