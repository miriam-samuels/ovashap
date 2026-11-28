import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { ForgotPasswordForm } from "@/components/auth/sign-in-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <AuthSplit panel="signIn">
      <ForgotPasswordForm />
    </AuthSplit>
  );
}
