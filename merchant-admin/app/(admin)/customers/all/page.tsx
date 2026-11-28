import type { Metadata } from "next";
import { CustomerDirectory } from "@/components/customers/customer-directory";
import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Customers" };

export default function AllCustomersPage() {
  return (
    <Page>
      <PageHeader
        title="Customers"
        actions={
          <ExportAction kind="customers" />
        }
      />
      <CustomerDirectory />
    </Page>
  );
}
