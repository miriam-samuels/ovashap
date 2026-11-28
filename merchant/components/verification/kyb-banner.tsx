"use client";

import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { KYB_COPY, type Kyb, type KybStatus } from "@/content/verification";
import type { Tone } from "@/types/dashboard";

type Locked = Exclude<KybStatus, "verified">;

const BANNER_TONES = { none: "warning", review: "info", rejected: "error" } as const;

const BODIES: Record<Locked, (kyb: Kyb) => string> = {
  none: () => KYB_COPY.banner.none.body,
  review: (kyb) => KYB_COPY.banner.review.body(submittedOn(kyb)),
  rejected: (kyb) => kyb.attempts[0]?.reason ?? KYB_COPY.banner.rejected.body,
};

export function KybBanner({ kyb }: { kyb: Kyb }) {
  if (kyb.status === "verified") return null;
  const copy = KYB_COPY.banner[kyb.status];
  return (
    <Alert
      tone={BANNER_TONES[kyb.status]}
      title={copy.title}
      actions={
        <Button asChild hierarchy="muted" size="sm">
          <Link href={ROUTES.settings.verification}>{copy.action}</Link>
        </Button>
      }
    >
      {BODIES[kyb.status](kyb)}
    </Alert>
  );
}

function submittedOn(kyb: Kyb) {
  return kyb.attempts[0]?.submitted.split(",")[0] ?? "";
}

const FOOTERS: Record<Locked, { tone: Tone; badge: string; action: string; hierarchy: "primary" | "soft"; href: string }> = {
  none: { tone: "warning", badge: "Verification needed", action: "Verify business", hierarchy: "primary", href: ROUTES.settings.verification },
  review: { tone: "info", badge: "Verification in review", action: "View status", hierarchy: "soft", href: ROUTES.settings.verification },
  rejected: {
    tone: "error",
    badge: "Verification rejected",
    action: "Resubmit",
    hierarchy: "primary",
    href: ROUTES.settings.verificationStep("details"),
  },
};

export function NgnLockedFooter({ status }: { status: Locked }) {
  const footer = FOOTERS[status];
  return (
    <div className="relative z-10 flex items-center justify-between gap-3">
      <Badge tone={footer.tone} dot>
        {footer.badge}
      </Badge>
      <Button asChild hierarchy={footer.hierarchy} size="sm">
        <Link href={footer.href}>{footer.action}</Link>
      </Button>
    </div>
  );
}
