import type { Metadata } from "next";
import { MerchantAssets } from "@/components/merchants/detail-tab-pages";

export const metadata: Metadata = { title: "Assets & currencies" };

export default function MerchantAssetsPage() {
  return <MerchantAssets />;
}
