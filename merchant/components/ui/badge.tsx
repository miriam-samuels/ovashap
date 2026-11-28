import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const styles: Record<BadgeStyle, Record<Tone, string>> = {
  soft: {
    neutral: "bg-bg-layer text-text-sub",
    primary: "bg-primary-mute text-primary-dark",
    secondary: "bg-secondary-mute text-secondary-dark",
    success: "bg-success-mute text-success-dark",
    warning: "bg-warning-mute text-warning-dark",
    error: "bg-error-mute text-error-dark",
    info: "bg-info-mute text-info-dark",
  },
  solid: {
    neutral: "bg-bg-weak text-text-inverse",
    primary: "bg-primary-base text-text-inverse",
    secondary: "bg-secondary-base text-text-inverse",
    success: "bg-success-base text-text-inverse",
    warning: "bg-warning-base text-text-inverse",
    error: "bg-error-base text-text-inverse",
    info: "bg-info-base text-text-inverse",
  },
};

const sizes = {
  xs: "h-5 px-1.5 text-caption-sm",
  sm: "h-6 px-2 text-caption-md",
  md: "h-7 px-2.5 text-caption-md",
  lg: "h-8 px-3 text-label-sm",
  xl: "h-9 px-3.5 text-label-sm",
} as const;

export const BADGE_STYLES = ["soft", "solid"] as const;
export type BadgeStyle = (typeof BADGE_STYLES)[number];
export type BadgeSize = keyof typeof sizes;

type BadgeProps = React.ComponentProps<"span"> & {
  tone?: Tone;
  variant?: BadgeStyle;
  size?: BadgeSize;
  dot?: boolean;
};

export function Badge({
  tone = "neutral",
  variant = "soft",
  size = "sm",
  dot = false,
  className,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded-full font-medium whitespace-nowrap",
        styles[variant][tone],
        sizes[size],
        className,
      )}
      {...props}
    >
      {dot ? <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-current" /> : null}
      {children}
    </span>
  );
}
