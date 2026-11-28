"use client";

import { CaretUpDown, Check } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { DropdownMenu } from "radix-ui";
import { ConsoleBadge, OvashapLogo } from "@/components/brand/brand";
import { useSidebar } from "@/components/shell/sidebar-context";
import { consoleMenuContent, consoleMenuItem } from "@/components/ui/console-menu";
import { isActiveRoute, WORKSPACE_URLS } from "@/constants/routes";
import { NAV_COUNTS, NAV_GROUPS, PRODUCTS, type NavLink } from "@/content/navigation";
import { cn } from "@/lib/cn";

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed, open, close } = useSidebar();

  return (
    <>
      <div
        aria-hidden
        onClick={close}
        className={cn(
          "fixed inset-0 z-40 bg-overlay transition-opacity lg:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />
      <aside
        aria-label="Main"
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-60 shrink-0 flex-col overflow-y-auto overscroll-contain bg-shell-bg px-3 pt-5 pb-6",
          "transition-[translate,width] duration-200",
          open ? "translate-x-0 shadow-xxl" : "-translate-x-full",
          "lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:translate-x-0 lg:shadow-none",
          collapsed && "lg:w-18",
        )}
      >
        <div className="flex shrink-0 pb-5">
          <ProductSwitcher collapsed={collapsed} />
        </div>

        <nav className="flex flex-col">
          {NAV_GROUPS.map((group, index) => (
            <div key={group.label ?? index} className="flex flex-col">
              {group.label ? (
                <p className={cn("px-3 pt-6 pb-2 text-caption-main font-semibold text-shell-text-soft uppercase", collapsed && "lg:sr-only")}>
                  {group.label}
                </p>
              ) : null}
              {group.items.map((item) => (
                <NavItem key={item.href} item={item} active={isActiveRoute(pathname, item.href)} collapsed={collapsed} />
              ))}
            </div>
          ))}
        </nav>
      </aside>
    </>
  );
}

function NavItem({ item, active, collapsed }: { item: NavLink; active: boolean; collapsed: boolean }) {
  const count = item.count ? NAV_COUNTS[item.count] : 0;
  const ItemIcon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(
        "relative flex h-10.25 shrink-0 items-center gap-3.5 rounded-item px-3 outline-none transition-colors",
        "focus-visible:ring-2 focus-visible:ring-secondary-base",
        active
          ? "bg-secondary-base text-card-title font-bold text-text-inverse"
          : "text-paragraph-sm text-shell-text hover:bg-secondary-base/10 hover:text-secondary-base",
        collapsed && "lg:justify-center lg:px-0",
      )}
    >
      <ItemIcon aria-hidden weight="light" className="size-4.5 shrink-0" />
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "lg:sr-only")}>{item.label}</span>
      {count ? (
        <span
          className={cn(
            "inline-flex h-4 min-w-5 shrink-0 items-center justify-center rounded-full bg-pink-base px-1.5 text-caption-main font-semibold text-text-inverse",
            collapsed && "lg:absolute lg:top-1 lg:right-2 lg:h-3.5 lg:min-w-3.5 lg:px-1",
          )}
        >
          {count}
          <span className="sr-only"> waiting</span>
        </span>
      ) : null}
    </Link>
  );
}

function ProductSwitcher({ collapsed }: { collapsed: boolean }) {
  return (
    <DropdownMenu.Root modal={false}>
      <DropdownMenu.Trigger
        aria-label="Switch console"
        className={cn(
          "flex h-10 items-center gap-2 rounded-lg bg-bg-subtle pr-2.5 pl-3 outline-none transition-colors hover:bg-bg-muted",
          "focus-visible:ring-2 focus-visible:ring-secondary-base",
          collapsed && "lg:w-12 lg:justify-center lg:px-0",
        )}
      >
        <span className={cn("flex items-center gap-2", collapsed && "lg:hidden")}>
          <OvashapLogo />
          <ConsoleBadge />
        </span>
        <CaretUpDown aria-hidden className="size-4 shrink-0 text-shell-text-strong" />
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={4} className={consoleMenuContent}>
          {PRODUCTS.map((product) =>
            product.current ? (
              <DropdownMenu.Item key={product.label} className={consoleMenuItem("selected")} aria-current="true">
                <span className="min-w-0 flex-1">{product.label}</span>
                <Check aria-hidden className="size-3.5 shrink-0" />
              </DropdownMenu.Item>
            ) : (
              <DropdownMenu.Item key={product.label} asChild className={consoleMenuItem()}>
                <a href={WORKSPACE_URLS.merchants}>{product.label}</a>
              </DropdownMenu.Item>
            ),
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
