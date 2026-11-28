import type { Metadata } from "next";
import { BusinessVerification } from "@/components/verification/verification-status";

export const metadata: Metadata = { title: "Business verification · Settings" };

export default function BusinessVerificationPage() {
  return <BusinessVerification />;
}
