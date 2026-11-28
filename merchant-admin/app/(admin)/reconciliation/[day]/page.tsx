import type { Metadata } from "next";
import { Page } from "@/components/layout/page";
import { ReconciliationDay } from "@/components/reconciliation/reconciliation-day";

export const metadata: Metadata = { title: "Reconciliation" };

export default async function ReconciliationDayPage(props: PageProps<"/reconciliation/[day]">) {
  const { day } = await props.params;
  return (
    <Page>
      <ReconciliationDay id={day} />
    </Page>
  );
}
