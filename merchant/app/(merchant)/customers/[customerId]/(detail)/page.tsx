import type { Metadata } from "next";
import { CustomerOverview } from "@/components/customers/customer-detail";

export const metadata: Metadata = { title: "Customer" };

export default function CustomerOverviewPage() {
  return <CustomerOverview />;
}
