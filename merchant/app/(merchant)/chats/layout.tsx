import { ChatsProvider } from "@/components/chats/chats-store";

export default function ChatsLayout({ children }: LayoutProps<"/chats">) {
  return <ChatsProvider>{children}</ChatsProvider>;
}
