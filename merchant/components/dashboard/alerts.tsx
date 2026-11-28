"use client";

import { ArrowRight, Globe, Info } from "@phosphor-icons/react";
import Link from "next/link";
import { useLatestUnread, useMarkNotificationRead } from "@/api/notifications/notifications";
import { useCustomDomain } from "@/api/storefront/storefront";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { ROUTES } from "@/constants/routes";

export function DashboardAlerts() {
  const domain = useCustomDomain().data;
  const rate = useLatestUnread("RATE_CHANGED");
  const markRead = useMarkNotificationRead();
  const failed = domain?.status === "FAILED" ? domain : null;
  if (!failed && !rate) return null;

  return (
    <div className="flex flex-col gap-4 @3xl:gap-6">
      {failed ? (
        <Callout
          tone="error"
          size="banner"
          icon={Globe}
          title={`Custom domain failed: ${failed.hostname}`}
          action={
            <Button asChild hierarchy="neutral" size="sm" trailingIcon={ArrowRight}>
              <Link href={ROUTES.storefront.webAddress}>Fix domain</Link>
            </Button>
          }
        >
          We couldn’t verify its DNS record. Your Ovashap address still works.
        </Callout>
      ) : null}
      {rate ? (
        <Callout
          tone="info"
          size="banner-sm"
          icon={Info}
          title={rate.title}
          action={
            <Button asChild hierarchy="neutral" size="sm" trailingIcon={ArrowRight}>
              <Link href={ROUTES.rates} onClick={() => markRead.mutate(rate.id)}>
                Review rates
              </Link>
            </Button>
          }
        >
          {rate.body}
        </Callout>
      ) : null}
    </div>
  );
}
