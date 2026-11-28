import type { Metadata } from "next";
import { ChatList } from "@/components/chat/chat-list";

export const metadata: Metadata = { title: "My chats" };

export default async function ChatsPage({ searchParams }: PageProps<"/chats">) {
  const { state } = await searchParams;
  return <ChatList initialTab={state === "resolved" ? "Resolved" : "Open"} />;
}
