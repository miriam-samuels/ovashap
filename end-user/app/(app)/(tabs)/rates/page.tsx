import type { Metadata } from "next";
import { RatesList } from "@/components/wallet/rates-list";

export const metadata: Metadata = { title: "Today’s rates" };

export default function RatesPage() {
  return <RatesList />;
}
