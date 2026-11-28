import type { Metadata } from "next";
import { ChatInbox } from "@/components/chats/chat-inbox";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Chats" };

export default function ChatsPage() {
  return (
    <Page>
      <PageHeader title="Chats" />
      <ChatInbox />
    </Page>
  );
}
