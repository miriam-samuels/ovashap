import type { Metadata } from "next";
import { MerchantBaseRates } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Base rates" };

export default function MerchantBaseRatesPage() {
  return <MerchantBaseRates />;
}
