import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { MerchantBalancesView } from "@/components/sub-accounts/merchant-balances";

export const metadata: Metadata = { title: "Sub-accounts" };

export default function SubAccountsPage() {
  return (
    <Page>
      <MerchantBalancesView />
    </Page>
  );
}
