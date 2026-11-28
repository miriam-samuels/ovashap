"use client";

import { CaretDown, CaretUpDown, SignOut } from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { AdminBadge, LogoMark, Wordmark } from "@/components/brand/brand";
import { useSidebar } from "@/components/shell/sidebar-context";
import { SignOutDialog } from "@/components/shell/sign-out-dialog";
import { WorkspaceMenu } from "@/components/shell/workspace-switcher";
import { useNavCounts } from "@/components/shell/nav-counts";
import { CountPill } from "@/components/ui/count-pill";
import { isActiveRoute } from "@/constants/routes";
import { NAV_GROUPS, type NavLink } from "@/content/navigation";
import { cn } from "@/lib/cn";

const row = cn(
  "flex h-10 w-full items-center gap-3 rounded-lg px-3 text-label-md transition-colors outline-none",
  "focus-visible:ring-2 focus-visible:ring-primary-base",
);
const activeRow =
  "rounded-item bg-shell-layer font-semibold text-shell-text-strong shadow-xs ring-1 ring-stroke-soft ring-inset";
const activeIcon = "text-primary-base";
const idleRow = "font-medium text-shell-text hover:bg-shell-hover";

export function Sidebar() {
  const pathname = usePathname();
  const { collapsed } = useSidebar();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <aside
      aria-label="Main"
      className={cn(
        "sticky top-0 hidden h-dvh shrink-0 flex-col gap-5 overflow-y-auto overscroll-contain bg-shell-bg pb-5",
        "transition-[width] duration-200 lg:flex",
        collapsed ? "w-20" : "w-66",
      )}
    >
      <div className="flex h-20 shrink-0 items-center px-5">
        <WorkspaceMenu>
          <button
            type="button"
            aria-label="Switch workspace"
            className={cn(
              "flex items-center gap-2 rounded-full bg-bg-subtle py-2 outline-none",
              "focus-visible:ring-2 focus-visible:ring-primary-base",
              collapsed ? "size-10 justify-center" : "px-3",
            )}
          >
            {collapsed ? (
              <LogoMark />
            ) : (
              <>
                <Wordmark />
                <AdminBadge />
                <CaretUpDown aria-hidden className="size-4 text-shell-text" />
              </>
            )}
          </button>
        </WorkspaceMenu>
      </div>

      <nav className="flex flex-1 flex-col gap-5 px-5">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-col gap-0.5">
            {collapsed ? null : (
              <p className="px-3 pb-1.5 text-overline-xs font-semibold text-shell-text-soft uppercase">
                {group.label}
              </p>
            )}
            {group.items.map((item) =>
              item.children && !collapsed ? (
                <NavSection key={item.href} item={item} pathname={pathname} />
              ) : (
                <NavItem
                  key={item.href}
                  item={item}
                  active={isActiveRoute(pathname, item.href)}
                  collapsed={collapsed}
                />
              ),
            )}
          </div>
        ))}

        <div className="flex-1" />

        <button
          type="button"
          onClick={() => setSigningOut(true)}
          title={collapsed ? "Sign out" : undefined}
          className={cn(row, idleRow, "rounded-md", collapsed && "justify-center px-0")}
        >
          <SignOut aria-hidden className="size-4.5 shrink-0 text-shell-text-soft" />
          <span className={cn(collapsed && "sr-only")}>Sign out</span>
        </button>
      </nav>
      <SignOutDialog open={signingOut} onOpenChange={setSigningOut} />
    </aside>
  );
}

function NavItem({
  item,
  active,
  collapsed,
}: {
  item: NavLink;
  active: boolean;
  collapsed: boolean;
}) {
  const counts = useNavCounts();
  const count = item.count ? counts[item.count] : undefined;
  const ItemIcon = item.icon;
  return (
    <Link
      href={item.href}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={cn(row, active ? activeRow : idleRow, collapsed && "justify-center px-0")}
    >
      <ItemIcon aria-hidden className={cn("size-5 shrink-0", active && activeIcon)} />
      <span className={cn("min-w-0 flex-1 truncate", collapsed && "sr-only")}>
        {item.label}
      </span>
      {count && !collapsed ? <CountPill count={count} tone={active ? "primary" : "default"} /> : null}
    </Link>
  );
}

function NavSection({ item, pathname }: { item: NavLink; pathname: string }) {
  const counts = useNavCounts();
  const count = item.count ? counts[item.count] : undefined;
  const inSection = isActiveRoute(pathname, item.href);
  const [open, setOpen] = useState(inSection);
  const ItemIcon = item.icon;
  const active = inSection && !open;

  return (
    <div className="flex flex-col gap-0.5">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className={cn(row, active ? activeRow : idleRow)}
      >
        <ItemIcon aria-hidden className={cn("size-5 shrink-0", active && activeIcon)} />
        <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
        {count ? <CountPill count={count} tone={active ? "primary" : "default"} /> : null}
        <CaretDown
          aria-hidden
          className={cn(
            "-ml-1 size-4 shrink-0 text-shell-text transition-transform",
            open && "rotate-180",
          )}
        />
      </button>

      {open ? (
        <ul className="ml-5.25 flex flex-col gap-0.5 border-l border-stroke-mild pl-2.5">
          {item.children?.map((child) => {
            const active =
              child.href === item.href ? pathname === item.href : inSection && pathname !== item.href;
            const ChildIcon = child.icon;
            return (
              <li key={child.href}>
                <Link
                  href={child.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(row, "h-9 gap-2", active ? activeRow : idleRow)}
                >
                  <ChildIcon
                    aria-hidden
                    className={cn("size-4 shrink-0", active ? activeIcon : "text-shell-text-soft")}
                  />
                  <span className="min-w-0 flex-1 truncate">{child.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
