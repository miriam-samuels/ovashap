import { DangerIcon, InfoCircleIcon } from "@/components/ui/iconly";
import Link from "next/link";
import { cn } from "@/lib/cn";

const tones = {
  error: { box: "border-status-error-text/25 bg-status-error-bg", icon: "text-status-error-text", glyph: DangerIcon },
  warning: { box: "border-status-warning-text/25 bg-status-warning-bg", icon: "text-status-warning-text", glyph: DangerIcon },
  info: { box: "border-status-info-text/25 bg-status-info-bg", icon: "text-status-info-text", glyph: InfoCircleIcon },
  success: { box: "border-status-success-text/25 bg-status-success-bg", icon: "text-status-success-text", glyph: InfoCircleIcon },
} as const;

export type ConsoleAlertTone = keyof typeof tones;

export function ConsoleAlert({
  tone,
  title,
  children,
  action,
  className,
}: {
  tone: ConsoleAlertTone;
  title: string;
  children?: React.ReactNode;
  action?: { label: string; href: string };
  className?: string;
}) {
  const { box, icon, glyph: Glyph } = tones[tone];
  return (
    <div role={tone === "error" ? "alert" : "status"} className={cn("flex flex-wrap items-start gap-3 rounded-md border px-4 py-3", box, className)}>
      <Glyph aria-hidden weight="fill" className={cn("mt-0.5 size-5 shrink-0", icon)} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="text-label-md font-semibold text-text-strong">{title}</p>
        {children ? <p className="text-paragraph-xs text-text-sub">{children}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="self-center rounded-xs text-caption-main font-bold text-secondary-base uppercase outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base max-sm:basis-full max-sm:pl-8"
        >
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
