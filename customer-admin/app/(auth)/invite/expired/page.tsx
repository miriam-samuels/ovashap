import type { Metadata } from "next";
import Link from "next/link";
import { AuthHeading } from "@/components/auth/auth-shell";
import { ConsoleButton } from "@/components/ui/console-button";
import { ROUTES } from "@/constants/routes";
import { INVITE } from "@/content/auth";

export const metadata: Metadata = { title: "Invite expired" };

export default function InviteExpiredPage() {
  return (
    <>
      <AuthHeading title="This invite has expired">
        Invites are valid for 72 hours. Ask the person who invited you to send a new one from Team &amp; roles.
      </AuthHeading>
      <div className="flex flex-col gap-0.5 rounded-card border border-stroke-soft p-4">
        <p className="text-card-title font-bold text-text-strong">Invite expired</p>
        <p className="text-caption-xs text-text-sub">
          Sent by {INVITE.inviter} on {INVITE.sentOn}.
        </p>
      </div>
      <ConsoleButton asChild size="lg" block>
        <Link href={ROUTES.auth.signIn}>Go to sign in</Link>
      </ConsoleButton>
    </>
  );
}
