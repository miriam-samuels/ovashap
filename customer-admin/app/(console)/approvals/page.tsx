import type { Metadata } from "next";
import { ApprovalQueue } from "@/components/approvals/approval-queue";
import { Page, PageHeader } from "@/components/layout/page";
import { KpiRow } from "@/components/ui/kpi-card";
import { APPROVAL_KPIS } from "@/content/approvals";

export const metadata: Metadata = { title: "Approvals" };

export default function ApprovalsPage() {
  return (
    <Page>
      <PageHeader title="Approvals" />
      <KpiRow kpis={APPROVAL_KPIS} />
      <ApprovalQueue />
    </Page>
  );
}
