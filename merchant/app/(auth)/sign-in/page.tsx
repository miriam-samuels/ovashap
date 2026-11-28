import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { SignInForm } from "@/components/auth/sign-in-forms";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthSplit panel="signIn">
      <SignInForm />
    </AuthSplit>
  );
}
