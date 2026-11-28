import type { Metadata } from "next";
import { MerchantCustomers } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Customers" };

export default function MerchantCustomersPage() {
  return <MerchantCustomers />;
}
