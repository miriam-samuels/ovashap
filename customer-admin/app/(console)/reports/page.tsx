import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <Page>
      <ReportsView tab="overview" />
    </Page>
  );
}
