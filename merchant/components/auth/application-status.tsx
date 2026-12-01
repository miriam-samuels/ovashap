"use client";

import { Envelope, Palette, SignOut } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLogout, useMe } from "@/api/auth/auth";
import { Wordmark } from "@/components/brand/brand";
import { AuthAside } from "@/components/auth/auth-parts";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { ROUTES } from "@/constants/routes";
import { APPLICATION_STEPS, REJECTION_REASON, SUPPORT_EMAIL } from "@/content/auth";
import { cn } from "@/lib/cn";

const tones = { pending: "bg-warning-mute", rejected: "bg-error-mute" } as const;

function StatusCard({
  tone,
  art,
  title,
  body,
  children,
}: {
  tone: keyof typeof tones;
  art: React.ReactNode;
  title: string;
  body: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("relative isolate flex flex-col gap-10 overflow-hidden rounded-3xl px-5 py-10 sm:gap-14 sm:px-14 sm:py-12", tones[tone])}>
      <Image
        src="/patterns/auth-dark.svg"
        alt=""
        width={1093}
        height={933}
        unoptimized
        className="pointer-events-none absolute top-1/2 left-1/2 -z-10 h-[932.76px] w-[1093.08px] max-w-none -translate-1/2 dark:invert"
      />
      <Wordmark size="lg" />
      <div className="flex flex-col gap-6">
        <div className="flex flex-col items-start gap-4">
          {art}
          <div className="flex flex-col gap-2">
            <h1 className="text-heading-md font-semibold text-text-strong">{title}</h1>
            <p className="text-paragraph-md text-text-sub">{body}</p>
          </div>
        </div>
        {children}
      </div>
    </section>
  );
}

function Overline({ className, children }: { className?: string; children: React.ReactNode }) {
  return <p className={cn("text-overline-sm font-semibold uppercase", className)}>{children}</p>;
}

function SignOutButton() {
  const router = useRouter();
  const logout = useLogout();
  return (
    <Button
      size="xl"
      hierarchy="muted"
      leadingIcon={SignOut}
      disabled={logout.isPending} loading={logout.isPending || logout.isSuccess}
      onClick={() => logout.mutate(undefined, { onSettled: () => router.replace(ROUTES.auth.signIn) })}
    >
      Sign out
    </Button>
  );
}

export function PendingReview() {
  const email = useMe().data?.email ?? "you";
  return (
    <>
      <StatusCard
        tone="pending"
        art={<Image src="/illustrations/hourglass.svg" alt="" width={60} height={69} unoptimized className="-rotate-[4.87deg]" />}
        title="Ovashap is reviewing your application"
        body={`We’ll email ${email} as soon as there’s a decision.`}
      >
        <div className="flex flex-col gap-4 rounded-2xl bg-bg-default p-6">
          <Overline className="text-text-soft">What happens next</Overline>
          <ol className="flex flex-col gap-4">
            {APPLICATION_STEPS.map((step, index) => (
              <li key={step} className="flex items-center gap-3">
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary-mute text-label-xs font-bold text-primary-dark">
                  {index + 1}
                </span>
                <span className="text-label-md font-medium text-text-strong">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      </StatusCard>
      <div className="flex flex-col gap-7">
        <p className="flex items-center gap-2.5 rounded-xl bg-primary-mute px-4 py-3 text-label-sm font-medium text-primary-dark">
          <Palette aria-hidden className="size-4.5 shrink-0 text-primary-base" />
          You can keep editing your branding while you wait.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Button asChild size="xl" leadingIcon={Palette}>
            <Link href={ROUTES.auth.setup(1)}>Edit branding</Link>
          </Button>
          <SignOutButton />
        </div>
      </div>
    </>
  );
}

export function ApplicationRejected() {
  const reason = useMe().data?.merchant?.statusReason ?? REJECTION_REASON;
  return (
    <>
      <StatusCard
        tone="rejected"
        art={<Image src="/illustrations/application-rejected.png" alt="" width={60} height={70.5} unoptimized />}
        title="Your application wasn’t approved"
        body="Ovashap reviewed your application and couldn’t approve it this time."
      >
        <div className="flex flex-col gap-1 rounded-2xl bg-bg-default p-2">
          <div className="flex flex-col gap-2 rounded-xl bg-bg-surface p-4">
            <Overline className="text-error-dark">Reason</Overline>
            <p className="text-paragraph-md text-text-sub">{reason}</p>
          </div>
          <a
            href={`mailto:${SUPPORT_EMAIL}`}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 outline-none hover:bg-bg-surface focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <IconTile icon={Envelope} tone="neutral" size="md" />
            <span className="flex flex-col">
              <span className="text-caption-md text-text-sub">Questions? Contact us</span>
              <span className="text-label-md font-semibold text-primary-base">{SUPPORT_EMAIL}</span>
            </span>
          </a>
        </div>
      </StatusCard>
      <div className="flex flex-col items-center gap-3">
        <SignOutButton />
        <AuthAside question="Have another account?" href={ROUTES.auth.signIn} cta="Sign in" size="sm" />
      </div>
    </>
  );
}
