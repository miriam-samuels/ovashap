import type { Metadata } from "next";
import { CustomerList } from "@/components/customers/customer-list";
import { Page } from "@/components/layout/page";
import { tabFromSlug } from "@/content/customers";

export const metadata: Metadata = { title: "Customers" };

export default async function CustomersPage(props: PageProps<"/customers">) {
  const { status } = await props.searchParams;
  return (
    <Page>
      <CustomerList initialTab={tabFromSlug(typeof status === "string" ? status : undefined)} />
    </Page>
  );
}
