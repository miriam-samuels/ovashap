"use client";

import { StatGrid } from "@/components/dashboard/kpi-grids";
import { useMerchantDetail } from "@/components/merchants/merchant-detail-shell";
import { MerchantVolumeCard } from "@/components/merchants/merchant-volume-card";
import { SectionLabel } from "@/components/ui/section-label";
import { customerActivity, ownWalletActivity, volumeAxis, volumeSeries } from "@/content/merchant-detail";

export function MerchantOverview() {
  const { merchant, account } = useMerchantDetail();
  return (
    <>
      <section className="flex flex-col gap-3">
        <SectionLabel>Customer activity · on merchant storefront</SectionLabel>
        <StatGrid stats={customerActivity(merchant, account)} columns={5} />
      </section>
      <section className="flex flex-col gap-3">
        <SectionLabel>Own wallet activity</SectionLabel>
        <StatGrid stats={ownWalletActivity(merchant, account)} columns={4} />
      </section>
      <MerchantVolumeCard
        axis={volumeAxis(account)}
        seriesFor={(scope, coin) => volumeSeries(account, scope === "customers" ? "CUSTOMER" : "MERCHANT", coin)}
      />
    </>
  );
}
