import type { Metadata } from "next";
import { CustomerTransactions } from "@/components/customers/customer-detail";

export const metadata: Metadata = { title: "Transactions" };

export default function CustomerTransactionsPage() {
  return <CustomerTransactions />;
}
