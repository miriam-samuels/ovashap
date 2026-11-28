import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ReconciliationView } from "@/components/balances/balances-view";
import { Page } from "@/components/layout/page";
import { Breadcrumb } from "@/components/ui/detail-parts";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Reconciliation" };

export default async function ReconciliationPage({ params }: PageProps<"/balances/[tab]">) {
  const { tab } = await params;
  if (tab !== "reconciliation") notFound();
  return (
    <Page>
      <Breadcrumb items={[{ label: "Provider balances", href: ROUTES.balances() }, { label: "Reconciliation" }]} />
      <ReconciliationView />
    </Page>
  );
}
