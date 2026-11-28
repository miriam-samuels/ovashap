import type { Metadata } from "next";
import { WithdrawReview } from "@/components/withdraw/withdraw-review";

export const metadata: Metadata = { title: "Review withdrawal" };

export default function WithdrawReviewPage() {
  return <WithdrawReview />;
}
