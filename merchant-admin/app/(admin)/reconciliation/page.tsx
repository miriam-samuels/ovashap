import { Info } from "@phosphor-icons/react/ssr";
import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { ReconReportTable } from "@/components/reconciliation/report-table";
import { Callout } from "@/components/ui/callout";
import { RECON_NOTE } from "@/content/reconciliation";

export const metadata: Metadata = { title: "Reconciliation" };

export default function ReconciliationPage() {
  return (
    <Page>
      <PageHeader title="Reconciliation" />
      <Callout tone="primary" size="compact" icon={Info} className="items-start">
        {RECON_NOTE}
      </Callout>
      <ReconReportTable />
    </Page>
  );
}
