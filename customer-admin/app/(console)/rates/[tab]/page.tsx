import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/page";
import { RatesView } from "@/components/rates/rates-view";
import type { RatesTab } from "@/content/rates";

export const metadata: Metadata = { title: "Rates & fees" };

export default async function RatesTabPage({ params }: PageProps<"/rates/[tab]">) {
  const { tab } = await params;
  if (tab !== "fees" && tab !== "history") notFound();
  return (
    <Page>
      <PageHeader title="Rates & fees" />
      <RatesView tab={tab as RatesTab} />
    </Page>
  );
}
