import type { Metadata } from "next";
import Link from "next/link";
import { AccessButton, AccessScreen } from "@/components/access/access-screen";
import { StatusMessage } from "@/components/access/status-message";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Password changed" };

export default function PasswordChangedPage() {
  return (
    <AccessScreen
      layout="done"
      footer={
        <AccessButton asChild>
          <Link href={ROUTES.signIn}>Go to sign in</Link>
        </AccessButton>
      }
    >
      <StatusMessage art="passwordChanged" spaced="page" title="Password changed">
        Sign in with your new password.
      </StatusMessage>
    </AccessScreen>
  );
}
