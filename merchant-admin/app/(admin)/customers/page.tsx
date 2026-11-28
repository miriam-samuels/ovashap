import type { Metadata } from "next";
import { CustomersOverview } from "@/components/customers/customers-overview";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Customers overview" };

export default function CustomersOverviewPage() {
  return (
    <Page>
      <PageHeader title="Customers overview" />
      <CustomersOverview />
    </Page>
  );
}
