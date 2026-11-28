import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/page";
import { RebalanceDetail } from "@/components/rebalancing/rebalancing-views";
import { rebalanceById } from "@/content/rebalancing";

export const metadata: Metadata = { title: "Rebalance" };

export default async function RebalancePage({ params, searchParams }: PageProps<"/rebalancing/[id]">) {
  const { id } = await params;
  const { state } = await searchParams;
  const rebalance = rebalanceById(decodeURIComponent(id));
  if (!rebalance) notFound();
  return (
    <Page>
      <RebalanceDetail rebalance={rebalance} failed={state === "failed"} />
    </Page>
  );
}
