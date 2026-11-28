import type { Metadata } from "next";
import { AuthSplit } from "@/components/auth/auth-layout";
import { NewPasswordForm } from "@/components/auth/sign-in-forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default function NewPasswordPage() {
  return (
    <AuthSplit panel="signIn">
      <NewPasswordForm />
    </AuthSplit>
  );
}
