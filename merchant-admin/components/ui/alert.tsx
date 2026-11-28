import type { Icon } from "@phosphor-icons/react";
import { CheckCircle, Info, Warning, XCircle } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/cn";

const tones = {
  warning: { box: "bg-warning-mute", icon: "text-warning-base", glyph: Warning },
  error: { box: "bg-error-mute", icon: "text-error-base", glyph: XCircle },
  info: { box: "bg-info-mute", icon: "text-info-base", glyph: Info },
  neutral: { box: "bg-bg-layer", icon: "text-text-sub", glyph: Info },
  success: { box: "bg-success-mute", icon: "text-success-base", glyph: CheckCircle },
} as const;

export type AlertTone = keyof typeof tones;

export function Alert({
  tone,
  icon,
  title,
  children,
  actions,
  className,
}: {
  tone: AlertTone;
  icon?: Icon;
  title: string;
  children?: React.ReactNode;
  actions?: React.ReactNode;
  className?: string;
}) {
  const style = tones[tone];
  const AlertIcon = icon ?? style.glyph;
  return (
    <div role="note" className={cn("flex items-start gap-3 rounded-xl p-4", style.box, className)}>
      <AlertIcon aria-hidden weight="fill" className={cn("size-6 shrink-0", style.icon)} />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p className="text-label-md font-semibold text-text-strong">{title}</p>
        {children ? <div className="text-paragraph-sm text-text-sub">{children}</div> : null}
        {actions ? <div className="flex flex-wrap gap-2 pt-2">{actions}</div> : null}
      </div>
    </div>
  );
}
