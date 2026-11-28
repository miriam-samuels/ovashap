"use client";

import { SidebarSimple } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { NotificationsButton } from "@/components/shell/notifications-button";
import { useSidebar } from "@/components/shell/sidebar-context";
import { ThemeSwitch } from "@/components/shell/theme-switch";
import { ROUTES } from "@/constants/routes";
import { navTrail, type TrailNames } from "@/content/navigation";
import { useMe } from "@/api/auth/auth";
import { useCustomerAccount } from "@/api/customers/customers";
import { useMerchantAccount } from "@/api/merchants/merchants";
import { useGreeting } from "@/hooks/use-greeting";

export function TopBar() {
  const { collapsed, toggle } = useSidebar();
  const greeting = useGreeting();
  const pathname = usePathname();
  const { data: me } = useMe();
  const merchantId = /^\/merchants\/([^/]+)/.exec(pathname)?.[1] ?? "";
  const customerId = /^\/customers\/([^/]+)/.exec(pathname)?.[1] ?? "";
  const merchantName = useMerchantAccount(merchantId, merchantId !== "" && merchantId !== "all").data?.merchant.name;
  const customerName = useCustomerAccount(customerId, customerId !== "" && customerId !== "all").data?.name;
  const names: TrailNames = { merchant: () => merchantName, customer: () => customerName };
  const onDashboard = pathname === ROUTES.dashboard;

  return (
    <header className="hidden h-20 shrink-0 items-center justify-between gap-4 bg-shell-bg px-8 lg:flex">
      <div className="flex min-w-0 items-center gap-5">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-pressed={collapsed}
          className="-m-1.5 grid place-items-center rounded-md p-1.5 text-shell-text transition-colors outline-none hover:bg-shell-layer focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <SidebarSimple aria-hidden className="size-4.5" />
        </button>
        <p className="truncate text-title-sm font-medium text-shell-text">
          {onDashboard
            ? `${greeting ?? "Welcome back"}${me?.firstName ? `, ${me.firstName}` : ""}`
            : navTrail(pathname, names)}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <NotificationsButton tone="shell" />
        <ThemeSwitch tone="shell" />
      </div>
    </header>
  );
}
