import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { RatesView } from "@/components/rates/rates-view";

export const metadata: Metadata = { title: "Rates & fees" };

export default function RatesPage() {
  return (
    <Page>
      <PageHeader title="Rates & fees" />
      <RatesView tab="rates" />
    </Page>
  );
}
