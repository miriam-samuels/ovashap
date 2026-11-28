import type { Metadata } from "next";
import { CustomerChats } from "@/components/customers/customer-tab-pages";

export const metadata: Metadata = { title: "Chats" };

export default function CustomerChatsPage() {
  return <CustomerChats />;
}
