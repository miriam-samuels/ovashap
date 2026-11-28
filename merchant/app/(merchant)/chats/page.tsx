import type { Metadata } from "next";
import { SupportChats } from "@/components/chats/support-chats";
import { Page } from "@/components/layout/page";

export const metadata: Metadata = { title: "Support chats" };

export default function ChatsPage() {
  return (
    <Page>
      <SupportChats />
    </Page>
  );
}
