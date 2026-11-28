import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-shell";
import { ConsoleButton } from "@/components/ui/console-button";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Password reset" };

export default function PasswordResetPage() {
  return (
    <>
      <AuthHeading title="Password reset">
        Your password has been changed and you have been signed out everywhere. Sign in with your new password.
      </AuthHeading>
      <ConsoleButton asChild size="lg" block>
        <Link href={ROUTES.auth.signIn}>Sign in</Link>
      </ConsoleButton>
    </>
  );
}
