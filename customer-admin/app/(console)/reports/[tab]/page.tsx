import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Page } from "@/components/layout/page";
import { ReportsView } from "@/components/reports/reports-view";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsTabPage({ params }: PageProps<"/reports/[tab]">) {
  const { tab } = await params;
  if (tab !== "top" && tab !== "distribution") notFound();
  return (
    <Page>
      <ReportsView tab={tab} />
    </Page>
  );
}
