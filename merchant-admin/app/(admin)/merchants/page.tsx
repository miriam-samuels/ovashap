import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { MerchantsOverview } from "@/components/merchants/merchants-overview";

export const metadata: Metadata = { title: "Merchants overview" };

export default function MerchantsOverviewPage() {
  return (
    <Page>
      <PageHeader title="Merchants overview" />
      <MerchantsOverview />
    </Page>
  );
}
