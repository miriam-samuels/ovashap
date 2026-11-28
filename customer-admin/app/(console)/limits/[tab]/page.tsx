import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page, PageHeader } from "@/components/layout/page";
import { LimitsView } from "@/components/limits/limits-view";
import type { LimitsTab } from "@/content/limits";

export const metadata: Metadata = { title: "Limits" };

export default async function LimitsTabPage({ params }: PageProps<"/limits/[tab]">) {
  const { tab } = await params;
  if (tab !== "thresholds" && tab !== "overrides") notFound();
  return (
    <Page>
      <PageHeader title="Limits" />
      <LimitsView tab={tab as LimitsTab} />
    </Page>
  );
}
