import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { WalletsView } from "@/components/sub-accounts/wallets-view";

export const metadata: Metadata = { title: "Sub-accounts" };

export default function SubAccountsPage() {
  return (
    <Page>
      <PageHeader title="Sub-accounts" />
      <WalletsView />
    </Page>
  );
}
