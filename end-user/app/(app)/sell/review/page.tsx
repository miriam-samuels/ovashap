import type { Metadata } from "next";
import { SellReview } from "@/components/sell/sell-review";

export const metadata: Metadata = { title: "Review your sale" };

export default function SellReviewPage() {
  return <SellReview />;
}
