import type { Metadata } from "next";
import { MerchantChats } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Chats" };

export default function MerchantChatsPage() {
  return <MerchantChats />;
}
