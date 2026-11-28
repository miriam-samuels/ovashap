import type { Metadata } from "next";
import { RatesPage } from "@/components/rates/rates-page";

export const metadata: Metadata = { title: "Rates & minimums" };

export default function DefaultRatesPage() {
  return <RatesPage tab="" />;
}
