"use client";

import type { Icon } from "@phosphor-icons/react";
import { Buildings, Globe, PaintBrush, ShareNetwork } from "@phosphor-icons/react";
import Link from "next/link";
import { DropdownMenu } from "radix-ui";
import { ROUTES } from "@/constants/routes";

const ITEMS: readonly { label: string; href: string; icon: Icon }[] = [
  { label: "Business profile", href: ROUTES.settings.businessProfile, icon: Buildings },
  { label: "Branding", href: ROUTES.storefront.branding, icon: PaintBrush },
  { label: "Web address", href: ROUTES.storefront.webAddress, icon: Globe },
  { label: "Share", href: ROUTES.storefront.share, icon: ShareNetwork },
];

export function BusinessMenu({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 flex w-56 flex-col gap-0.5 rounded-xl border border-stroke-soft bg-bg-default p-2 shadow-menu outline-none"
        >
          {ITEMS.map(({ label, href, icon: ItemIcon }) => (
            <DropdownMenu.Item key={href} asChild>
              <Link
                href={href}
                className="flex h-10 items-center gap-2.5 rounded-item px-3 text-label-md font-normal text-text-strong outline-none data-[highlighted]:bg-bg-layer"
              >
                <ItemIcon aria-hidden className="size-5 shrink-0" />
                {label}
              </Link>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
