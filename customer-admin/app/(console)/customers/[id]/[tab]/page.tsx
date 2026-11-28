import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/customers/customer-detail";
import { Page } from "@/components/layout/page";
import { CUSTOMER_TABS, customerById, type CustomerTab } from "@/content/customers";

export async function generateMetadata({ params }: PageProps<"/customers/[id]/[tab]">): Promise<Metadata> {
  const { id } = await params;
  return { title: customerById(decodeURIComponent(id))?.name ?? "Customer" };
}

export default async function CustomerTabPage({ params }: PageProps<"/customers/[id]/[tab]">) {
  const { id, tab } = await params;
  const customer = customerById(decodeURIComponent(id));
  if (!customer || !CUSTOMER_TABS.some((item) => item.value === tab) || tab === "overview") notFound();
  return (
    <Page>
      <CustomerDetail customer={customer} tab={tab as CustomerTab} />
    </Page>
  );
}
