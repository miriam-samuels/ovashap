import type { Metadata } from "next";
import { MerchantSubAccounts } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Sub-accounts" };

export default function MerchantSubAccountsPage() {
  return <MerchantSubAccounts />;
}
