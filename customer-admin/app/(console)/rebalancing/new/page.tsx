import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { NewRebalance } from "@/components/rebalancing/rebalancing-views";
import { Breadcrumb } from "@/components/ui/detail-parts";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "New rebalance" };

export default async function NewRebalancePage({ searchParams }: PageProps<"/rebalancing/new">) {
  const { to } = await searchParams;
  return (
    <Page>
      <Breadcrumb items={[{ label: "Rebalancing", href: ROUTES.rebalancing }, { label: "New rebalance" }]} />
      <PageHeader title="New rebalance" />
      <NewRebalance initialTo={to === "NGN" || to === "USDT" ? to : "ZAR"} />
    </Page>
  );
}
