import type { Metadata } from "next";
import { ChatInbox } from "@/components/chats/chat-inbox";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Chats" };

export default async function ChatPage({ params }: PageProps<"/chats/[id]">) {
  const { id } = await params;
  return (
    <Page>
      <PageHeader title="Chats" />
      <ChatInbox chatId={decodeURIComponent(id)} />
    </Page>
  );
}
