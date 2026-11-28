"use client";

import { createContext, useContext } from "react";
import { type MerchantAccount, toMerchant, useMerchantAccount } from "@/api/merchants/merchants";
import { MerchantHeader } from "@/components/merchants/merchant-header";
import { Card } from "@/components/ui/card";
import { NavTabs } from "@/components/ui/nav-tabs";
import { ROUTES } from "@/constants/routes";
import { DETAIL_TABS } from "@/content/merchant-detail";
import type { Merchant } from "@/types/merchant";
import { PageSkeleton } from "@/components/ui/skeleton";

type Detail = { merchant: Merchant; account: MerchantAccount };

const DetailContext = createContext<Detail | null>(null);

export function MerchantDetailShell({ id, children }: { id: string; children: React.ReactNode }) {
  const query = useMerchantAccount(id);

  if (query.error) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">We couldn’t open this merchant</p>
        <p className="text-paragraph-sm text-text-sub">{query.error.message}</p>
      </Card>
    );
  }
  if (!query.data) return <PageSkeleton title={false} />;

  const detail = { merchant: toMerchant(query.data.merchant), account: query.data };
  return (
    <DetailContext.Provider value={detail}>
      <MerchantHeader merchant={detail.merchant} />
      <NavTabs
        label={`${detail.merchant.name} sections`}
        tabs={DETAIL_TABS.map((tab) => ({
          href: ROUTES.merchants.detail(id, tab.slug),
          label: tab.label,
          exact: tab.slug === "",
        }))}
      />
      {children}
    </DetailContext.Provider>
  );
}

export function useMerchantDetail() {
  const detail = useContext(DetailContext);
  if (!detail) throw new Error("Merchant tabs need <MerchantDetailShell> (merchants/[merchantId]/(detail)/layout.tsx).");
  return detail;
}
