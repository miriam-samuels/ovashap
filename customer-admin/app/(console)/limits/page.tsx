import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { LimitsView } from "@/components/limits/limits-view";

export const metadata: Metadata = { title: "Limits" };

export default function LimitsPage() {
  return (
    <Page>
      <PageHeader title="Limits" />
      <LimitsView tab="limits" />
    </Page>
  );
}
