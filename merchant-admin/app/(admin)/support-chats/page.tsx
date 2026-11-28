import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { SupportChatsView } from "@/components/support-chats/support-chats-view";

export const metadata: Metadata = { title: "Support chats" };

export default async function SupportChatsPage(props: PageProps<"/support-chats">) {
  const { chat } = await props.searchParams;
  return (
    <Page>
      <PageHeader title="Support chats" />
      <SupportChatsView initialId={typeof chat === "string" ? chat : undefined} />
    </Page>
  );
}
