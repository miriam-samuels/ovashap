import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { SignInCodeForm } from "@/components/auth/sign-in-forms";

export const metadata: Metadata = { title: "Sign-in code" };

export default function SignInCodePage() {
  return (
    <AuthSplit panel="signIn">
      <SignInCodeForm />
    </AuthSplit>
  );
}
