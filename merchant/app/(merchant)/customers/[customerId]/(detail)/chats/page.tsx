import type { Metadata } from "next";
import { CustomerChats } from "@/components/customers/customer-detail";

export const metadata: Metadata = { title: "Chats" };

export default function CustomerChatsPage() {
  return <CustomerChats />;
}
