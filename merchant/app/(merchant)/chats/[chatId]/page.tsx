import type { Metadata } from "next";
import { SupportChats } from "@/components/chats/support-chats";
import { Page } from "@/components/layout/page";

export const metadata: Metadata = { title: "Support chats" };

export default async function ChatPage(props: PageProps<"/chats/[chatId]">) {
  const { chatId } = await props.params;
  return (
    <Page>
      <SupportChats chatId={chatId} />
    </Page>
  );
}
