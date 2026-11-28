import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CustomerDetail } from "@/components/customers/customer-detail";
import { Page } from "@/components/layout/page";
import { customerById } from "@/content/customers";

export async function generateMetadata({ params }: PageProps<"/customers/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: customerById(decodeURIComponent(id))?.name ?? "Customer" };
}

export default async function CustomerPage({ params }: PageProps<"/customers/[id]">) {
  const { id } = await params;
  const customer = customerById(decodeURIComponent(id));
  if (!customer) notFound();
  return (
    <Page>
      <CustomerDetail customer={customer} tab="overview" />
    </Page>
  );
}
