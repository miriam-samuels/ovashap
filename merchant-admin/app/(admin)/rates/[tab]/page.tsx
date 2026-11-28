import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RatesPage } from "@/components/rates/rates-page";
import { isRateTab, RATE_TABS } from "@/content/rates";

export const dynamicParams = false;

export function generateStaticParams() {
  return RATE_TABS.filter((tab) => tab.slug).map((tab) => ({ tab: tab.slug }));
}

export async function generateMetadata(props: PageProps<"/rates/[tab]">): Promise<Metadata> {
  const { tab } = await props.params;
  const label = RATE_TABS.find((t) => t.slug === tab)?.label;
  return { title: label ? `${label} · Rates & minimums` : "Rates & minimums" };
}

export default async function RatesTabPage(props: PageProps<"/rates/[tab]">) {
  const { tab } = await props.params;
  if (!isRateTab(tab) || tab === "") notFound();
  return <RatesPage tab={tab} />;
}
