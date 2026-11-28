import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { MovementsTable } from "@/components/sub-accounts/movements-table";
import { SubAccountsHeader } from "@/components/sub-accounts/sub-accounts-header";

export const metadata: Metadata = { title: "Movement History · Sub-accounts" };

export default function MovementHistoryPage() {
  return (
    <Page>
      <SubAccountsHeader />
      <MovementsTable />
    </Page>
  );
}
