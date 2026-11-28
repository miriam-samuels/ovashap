import type { Metadata } from "next";
import { AuthCentered } from "@/components/auth/auth-layout";
import { PendingReview } from "@/components/auth/application-status";

export const metadata: Metadata = { title: "Application in review" };

export default function PendingReviewPage() {
  return (
    <AuthCentered>
      <PendingReview />
    </AuthCentered>
  );
}
