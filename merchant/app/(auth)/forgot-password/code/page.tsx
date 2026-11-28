import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { RecoveryCodeForm } from "@/components/auth/sign-in-forms";

export const metadata: Metadata = { title: "Check your email" };

export default function RecoveryCodePage() {
  return (
    <AuthSplit panel="signIn">
      <RecoveryCodeForm />
    </AuthSplit>
  );
}
