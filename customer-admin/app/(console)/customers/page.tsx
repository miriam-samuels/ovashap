import type { Metadata } from "next";
import { CustomersTable } from "@/components/customers/customers-table";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage({ searchParams }: PageProps<"/customers">) {
  const { tab } = await searchParams;
  const initialTab = tab === "frozen" ? "Frozen" : tab === "pending" ? "Pending KYC" : "All";
  return (
    <Page>
      <PageHeader title="Customers" />
      <CustomersTable initialTab={initialTab} />
    </Page>
  );
}
