import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { RateHistoryTable } from "@/components/rates/rate-history-table";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Rate history" };

export default function RateHistoryPage() {
  return (
    <Page>
      <PageHeader title="Rate history" back={{ href: ROUTES.rates, label: "Back to rates" }} />
      <RateHistoryTable />
    </Page>
  );
}
