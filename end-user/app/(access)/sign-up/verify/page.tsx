import type { Metadata } from "next";
import { VerifyEmailStep } from "@/components/access/sign-up-forms";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return <VerifyEmailStep />;
}
