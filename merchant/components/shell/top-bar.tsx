"use client";

import { Copy, Globe, SidebarSimple } from "@phosphor-icons/react";
import { usePathname } from "next/navigation";
import { CopyStoreLink } from "@/components/shell/copy-store-link";
import { NotificationsMenu } from "@/components/notifications/notifications-menu";
import { useSidebar } from "@/components/shell/sidebar-context";
import { ThemeSwitch } from "@/components/shell/theme-switch";
import { ROUTES } from "@/constants/routes";
import { customerIdIn, navTrail } from "@/content/navigation";
import { useCustomer } from "@/api/customers/customers";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";
import { useGreeting } from "@/hooks/use-greeting";
import { StoreAddress, useStoreAddress } from "@/components/storefront/storefront-store";

export function TopBar() {
  const { firstName } = useCurrentMerchant();
  const { collapsed, toggle } = useSidebar();
  const greeting = useGreeting();
  const pathname = usePathname();
  const storeAddress = useStoreAddress();
  const onDashboard = pathname === ROUTES.dashboard;
  const customerId = customerIdIn(pathname);
  const customer = useCustomer(customerId ?? "", Boolean(customerId)).data;

  return (
    <header className="hidden h-20 shrink-0 items-center justify-between gap-4 border-b border-stroke-mild bg-bg-default px-8 lg:flex">
      <div className="flex min-w-0 items-center gap-5">
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-pressed={collapsed}
          className="-m-1.5 grid place-items-center rounded-md p-1.5 text-text-sub transition-colors outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <SidebarSimple aria-hidden className="size-4.5" />
        </button>
        <p className="truncate text-title-sm font-medium text-text-sub">
          {onDashboard ? `${greeting ?? "Welcome back"}, ${firstName}` : navTrail(pathname, customer?.name)}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <CopyStoreLink>
          {(copy) => (
            <button
              type="button"
              onClick={copy}
              aria-label={`Copy store link, ${storeAddress}`}
              className="flex h-10 items-center gap-2 rounded-full bg-bg-layer px-3.5 text-label-sm font-medium text-text-strong transition-colors outline-none hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <Globe aria-hidden className="size-4 text-secondary-base" />
              <StoreAddress />
              <Copy aria-hidden className="size-4 text-text-soft" />
            </button>
          )}
        </CopyStoreLink>
        <NotificationsMenu tone="outline" />
        <ThemeSwitch />
      </div>
    </header>
  );
}
