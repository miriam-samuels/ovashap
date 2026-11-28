import type { Metadata } from "next";
import { KybList } from "@/components/kyb/kyb-list";
import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Verifications" };

export default function VerificationsPage() {
  return (
    <Page>
      <PageHeader title="Verifications" actions={<ExportAction kind="verifications" />} />
      <KybList />
    </Page>
  );
}
