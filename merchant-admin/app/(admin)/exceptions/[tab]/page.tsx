import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExceptionsView } from "@/components/exceptions/exceptions-view";
import { Page, PageHeader } from "@/components/layout/page";
import { EXCEPTION_TABS, isExceptionTab } from "@/content/exceptions";

export const dynamicParams = false;

export function generateStaticParams() {
  return EXCEPTION_TABS.filter((tab) => tab.slug).map((tab) => ({ tab: tab.slug }));
}

export async function generateMetadata(props: PageProps<"/exceptions/[tab]">): Promise<Metadata> {
  const { tab } = await props.params;
  const label = EXCEPTION_TABS.find((t) => t.slug === tab)?.label;
  return { title: label ? `${label} · Exceptions` : "Exceptions" };
}

export default async function ExceptionQueuePage(props: PageProps<"/exceptions/[tab]">) {
  const { tab } = await props.params;
  if (!isExceptionTab(tab) || tab === "") notFound();
  return (
    <Page>
      <PageHeader title="Exceptions" />
      <ExceptionsView tab={tab} />
    </Page>
  );
}
