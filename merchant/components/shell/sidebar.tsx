"use client";

import { CaretRight, Copy, Link as LinkIcon, SignOut } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { BusinessMenu } from "@/components/shell/business-menu";
import { CopyStoreLink } from "@/components/shell/copy-store-link";
import { useSidebar } from "@/components/shell/sidebar-context";
import { SignOutDialog } from "@/components/shell/sign-out-dialog";
import { CountPill } from "@/components/ui/count-pill";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { isActiveRoute } from "@/constants/routes";
import { NAV_GROUPS, type NavLink } from "@/content/navigation";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";
import { useNavCount } from "@/hooks/use-nav-count";
import { cn } from "@/lib/cn";
import { StoreAddress } from "@/components/storefront/storefront-store";

const row = cn(
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-label-md transition-colors outline-none",
  "focus-visible:ring-2 focus-visible:ring-primary-base",
);
const activeRow = "rounded-item bg-bg-layer font-semibold text-text-strong shadow-xs ring-1 ring-stroke-soft ring-inset";
const idleRow = "font-medium text-text-sub hover:bg-bg-surface hover:text-text-strong";

export function Sidebar() {
  const business = useCurrentMerchant();
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <aside
      aria-label="Main"
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col gap-5 overflow-y-auto overscroll-contain border-r border-stroke-mild bg-bg-default pb-5",
        "transition-[width] duration-200 lg:flex",
        collapsed ? "w-20" : "w-66",
      )}
    >
      <div className="flex h-20 shrink-0 items-center border-b border-stroke-mild px-5">
        <BusinessMenu>
          <button
            type="button"
            aria-label={`${business.name} menu`}
            className={cn(
              "flex min-w-0 flex-1 items-center gap-2.5 rounded-lg bg-bg-layer text-left outline-none transition-colors hover:bg-bg-subtle",
              "focus-visible:ring-2 focus-visible:ring-primary-base",
              collapsed ? "justify-center p-1" : "px-3 py-2.5",
            )}
          >
            <MerchantLogo initials={business.initials} src={business.logoUrl} color={business.color} />
            {collapsed ? null : (
              <>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-label-md font-semibold text-text-strong">{business.name}</span>
                  <span className="truncate text-caption-sm text-text-soft"><StoreAddress /></span>
                </span>
                <CaretRight aria-hidden className="size-4.5 shrink-0 text-text-soft" />
              </>
            )}
          </button>
        </BusinessMenu>
      </div>

      <nav className="flex flex-1 flex-col gap-5 px-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            {collapsed ? null : (
              <p className="px-3 pb-1.5 text-overline-xs font-semibold text-text-soft uppercase">{group.label}</p>
            )}
            {group.items.map((item) => (
              <NavItem key={item.href} item={item} active={isActiveRoute(pathname, item.href)} collapsed={collapsed} />
            ))}
          </div>
        ))}

        <div className="flex-1" />

        <CopyStoreLink>
          {(copy) => (collapsed ? <CollapsedShare onCopy={copy} /> : <ShareCard onCopy={copy} />)}
        </CopyStoreLink>

        <button
          type="button"
          onClick={() => setSigningOut(true)}
          title={collapsed ? "Sign out" : undefined}
          className={cn(row, idleRow, "rounded-md", collapsed && "justify-center px-0")}
        >
          <SignOut aria-hidden className="size-4.5 shrink-0" />
          <span className={cn(collapsed && "sr-only")}>Sign out</span>
        </button>
      </nav>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </aside>
  );
}

function NavItem({ item, active, collapsed }: { item: NavLink; active: boolean; collapsed: boolean }) {
  const ItemIcon = item.icon;
  const count = useNavCount(item);
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(row, active ? activeRow : idleRow, collapsed && "justify-center px-0")}
    >
      <ItemIcon aria-hidden className={cn("size-5 shrink-0", active && "text-primary-base")} />
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>{item.label}</span>
      {count && !collapsed ? <CountPill count={count} /> : null}
    </Link>
  );
}

function ShareCard({ onCopy }: { onCopy: () => void }) {
  return (
    <div className="relative flex shrink-0 flex-col gap-3 overflow-hidden rounded-xl bg-primary-base p-4">
      <Image
        src="/patterns/share-card.svg"
        alt=""
        width={262.5}
        height={224}
        unoptimized
        className="pointer-events-none absolute -top-10 -left-15 max-w-none"
      />
      <div className="relative flex items-center gap-2.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-md bg-bg-default">
          <LinkIcon aria-hidden className="size-5.5 text-primary-base" />
        </span>
        <span className="flex min-w-0 flex-col">
          <span className="text-label-sm font-semibold text-text-inverse">Share your storefront</span>
          <span className="text-caption-sm text-opacity-white-8">Grow your customer list</span>
        </span>
      </div>
      <button
        type="button"
        onClick={onCopy}
        className="relative flex items-center justify-center gap-1.5 rounded-full bg-opacity-white-2 px-3 py-2 text-label-xs font-semibold text-text-inverse transition-colors outline-none hover:bg-opacity-white-4 focus-visible:ring-2 focus-visible:ring-text-inverse"
      >
        <Copy aria-hidden className="size-3.5" />
        Copy store link
      </button>
    </div>
  );
}

function CollapsedShare({ onCopy }: { onCopy: () => void }) {
  return (
    <button
      type="button"
      onClick={onCopy}
      title="Copy store link"
      aria-label="Copy store link"
      className="grid h-10 w-full shrink-0 place-items-center rounded-xl bg-primary-base text-text-inverse outline-none hover:bg-primary-base/90 focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2"
    >
      <LinkIcon aria-hidden className="size-5" />
    </button>
  );
}
