import type { Metadata } from "next";
import { MerchantTransactions } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Transactions" };

export default function MerchantTransactionsPage() {
  return <MerchantTransactions />;
}
