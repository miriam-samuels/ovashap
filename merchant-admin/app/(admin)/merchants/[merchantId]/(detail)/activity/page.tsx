import type { Metadata } from "next";
import { MerchantActivityLog } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Activity" };

export default function MerchantActivityPage() {
  return <MerchantActivityLog />;
}
