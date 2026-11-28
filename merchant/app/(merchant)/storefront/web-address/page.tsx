import type { Metadata } from "next";
import { WebAddress } from "@/components/storefront/web-address";

export const metadata: Metadata = { title: "Web address · Storefront" };

export default function WebAddressPage() {
  return <WebAddress />;
}
