import type { Metadata } from "next";
import { MerchantOverview } from "@/components/merchants/merchant-overview";

export const metadata: Metadata = { title: "Merchant" };

export default function MerchantOverviewPage() {
  return <MerchantOverview />;
}
