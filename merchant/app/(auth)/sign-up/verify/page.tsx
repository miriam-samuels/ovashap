import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { VerifyEmailForm } from "@/components/auth/sign-up-forms";

export const metadata: Metadata = { title: "Check your email" };

export default function VerifyEmailPage() {
  return (
    <AuthSplit panel="signUp">
      <VerifyEmailForm />
    </AuthSplit>
  );
}
