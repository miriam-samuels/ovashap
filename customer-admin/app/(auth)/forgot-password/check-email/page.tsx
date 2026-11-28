import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/auth-shell";
import { ConsoleButton } from "@/components/ui/console-button";
import Link from "next/link";
import { ROUTES } from "@/constants/routes";

export const metadata: Metadata = { title: "Check your email" };

export default async function CheckEmailPage({ searchParams }: PageProps<"/forgot-password/check-email">) {
  const { email } = await searchParams;
  const address = typeof email === "string" && email ? email : "your email";
  return (
    <>
      <AuthHeading title="Check your email">
        If {address} has an account, we have sent a link to reset your password. It expires in 30 minutes.
      </AuthHeading>
      <div className="flex flex-col gap-4">
        <ConsoleButton asChild size="lg" block>
          <Link href={ROUTES.auth.signIn}>Back to sign in</Link>
        </ConsoleButton>
        <p className="text-center text-paragraph-sm text-text-sub">
          Didn’t get it?{" "}
          <Link href={ROUTES.auth.forgotPassword} className="rounded-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base">
            Send it again
          </Link>
        </p>
      </div>
    </>
  );
}
