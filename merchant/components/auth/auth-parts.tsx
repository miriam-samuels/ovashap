"use client";

import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LogoTile } from "@/components/brand/brand";
import { CodeInput } from "@/components/ui/code-input";
import { CODE_LENGTH, RESEND_SECONDS } from "@/content/auth";
import { cn } from "@/lib/cn";

const ART = {
  logo: null,
  otp: { src: "/illustrations/otp-access-code.svg", width: 62, height: 69 },
  key: { src: "/illustrations/security-key.svg", width: 60, height: 69 },
} as const;

export type AuthArt = keyof typeof ART;

export function AuthArtwork({ art }: { art: AuthArt }) {
  const image = ART[art];
  if (!image) return <LogoTile />;
  return <Image src={image.src} alt="" width={image.width} height={image.height} unoptimized priority />;
}

export function AuthHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex w-full flex-col gap-2 text-center">
      <h1 className="text-heading-md font-semibold text-text-strong">{title}</h1>
      <p className="text-paragraph-md text-text-sub">{children}</p>
    </div>
  );
}

const asides = {
  md: { text: "text-paragraph-md", link: "text-label-lg underline underline-offset-2" },
  sm: { text: "text-paragraph-sm", link: "text-label-sm hover:underline" },
} as const;

export function AuthAside({
  question,
  href,
  cta,
  size = "md",
}: {
  question: string;
  href: string;
  cta: string;
  size?: keyof typeof asides;
}) {
  return (
    <p className={cn("text-center text-text-sub", asides[size].text)}>
      {question}{" "}
      <Link
        href={href}
        className={cn(
          "font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:ring-2 focus-visible:ring-primary-base",
          asides[size].link,
        )}
      >
        {cta}
      </Link>
    </p>
  );
}

export function CodeEntry({
  value,
  onChange,
  label,
  error,
  onResend,
}: {
  value: string;
  onChange: (value: string) => void;
  label: string;
  error?: string;
  onResend?: () => void;
}) {
  const [resendIn, setResendIn] = useState(RESEND_SECONDS);

  useEffect(() => {
    if (resendIn <= 0) return;
    const timer = setTimeout(() => setResendIn((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendIn]);

  return (
    <>
      <div className="flex w-full max-w-100 flex-col gap-2 py-2">
        <CodeInput label={label} value={value} onChange={onChange} length={CODE_LENGTH} block autoFocus invalid={Boolean(error)} />
        {error ? <p className="text-center text-caption-md text-error-base">{error}</p> : null}
      </div>
      <p className="flex flex-wrap items-center justify-center gap-1.5 text-paragraph-sm text-text-sub">
        Didn’t get it?
        {resendIn > 0 ? (
          <span className="text-label-sm font-semibold text-primary-base">Resend code in 0:{String(resendIn).padStart(2, "0")}</span>
        ) : (
          <button
            type="button"
            onClick={() => {
              setResendIn(RESEND_SECONDS);
              onChange("");
              onResend?.();
            }}
            className="text-label-sm font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
          >
            Resend code
          </button>
        )}
      </p>
    </>
  );
}
