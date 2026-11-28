import type { Metadata } from "next";
import { ExceptionsView } from "@/components/exceptions/exceptions-view";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Exceptions" };

export default async function ExceptionsPage(props: PageProps<"/exceptions">) {
  const { credit } = await props.searchParams;
  return (
    <Page>
      <PageHeader title="Exceptions" />
      <ExceptionsView tab="" creditId={typeof credit === "string" ? credit : undefined} />
    </Page>
  );
}
