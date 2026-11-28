"use client";

import { CaretDown } from "@phosphor-icons/react";
import { BusinessMenu } from "@/components/shell/business-menu";
import { NotificationsMenu } from "@/components/notifications/notifications-menu";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { StoreAddress } from "@/components/storefront/storefront-store";
import { useCurrentMerchant } from "@/hooks/use-current-merchant";

export function MobileHeader() {
  const business = useCurrentMerchant();
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-stroke-soft bg-bg-default px-4 pt-[max(--spacing(3),env(safe-area-inset-top))] pb-3 lg:hidden">
      <div className="flex min-w-0 flex-1">
        <BusinessMenu>
          <button
            type="button"
            aria-label={`${business.name} menu`}
            className="flex min-w-0 items-center gap-2 rounded-lg text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <MerchantLogo initials={business.initials} src={business.logoUrl} color={business.color} />
            <span className="flex min-w-0 flex-col">
              <span className="truncate text-label-md font-semibold text-text-strong">{business.name}</span>
              <span className="truncate text-caption-sm text-text-soft"><StoreAddress /></span>
            </span>
            <CaretDown aria-hidden className="size-3.5 shrink-0 text-text-soft" />
          </button>
        </BusinessMenu>
      </div>
      <NotificationsMenu />
    </header>
  );
}
