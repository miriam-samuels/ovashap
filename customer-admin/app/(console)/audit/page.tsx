import type { Metadata } from "next";
import { AuditLog } from "@/components/audit/audit-log";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Audit log" };

export default function AuditPage() {
  return (
    <Page>
      <PageHeader title="Audit log" />
      <AuditLog />
    </Page>
  );
}
