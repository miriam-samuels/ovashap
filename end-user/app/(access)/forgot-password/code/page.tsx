import type { Metadata } from "next";
import { RecoveryCodeStep } from "@/components/access/forgot-password-forms";

export const metadata: Metadata = { title: "Check your email" };

export default function ForgotPasswordCodePage() {
  return <RecoveryCodeStep />;
}
