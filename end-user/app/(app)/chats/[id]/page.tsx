import type { Metadata } from "next";
import { ChatScreen } from "@/components/chat/chat-screen";

export const metadata: Metadata = { title: "Chat" };

export default async function ChatPage({ params }: PageProps<"/chats/[id]">) {
  const { id } = await params;
  return <ChatScreen id={id} />;
}
