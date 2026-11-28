import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { NewRebalanceAction, RebalanceList } from "@/components/rebalancing/rebalancing-views";

export const metadata: Metadata = { title: "Rebalancing" };

export default function RebalancingPage() {
  return (
    <Page>
      <PageHeader title="Rebalancing" actions={<NewRebalanceAction />} />
      <RebalanceList />
    </Page>
  );
}
