import { cn } from "@/lib/cn";

const tones = {
  info: "bg-status-info-bg text-status-info-text",
  success: "bg-status-success-bg text-status-success-text",
  warning: "bg-status-warning-bg text-status-warning-text",
  neutral: "bg-status-neutral-bg text-status-neutral-text",
  error: "bg-status-error-bg text-status-error-text",
  orange: "bg-status-orange-bg text-status-orange-text",
} as const;

export type StatusTone = keyof typeof tones;

export function Status({ tone, children, className }: { tone: StatusTone; children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 max-w-full shrink-0 items-center justify-center truncate rounded-full px-2.5 text-caption-xs whitespace-nowrap",
        tones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}
