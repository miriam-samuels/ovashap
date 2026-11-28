import type { Metadata } from "next";
import { ShareStorefront } from "@/components/storefront/share-storefront";

export const metadata: Metadata = { title: "Share · Storefront" };

export default function SharePage() {
  return <ShareStorefront />;
}
