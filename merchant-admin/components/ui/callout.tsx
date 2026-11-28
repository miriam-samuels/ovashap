import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const tones = {
  warning: { box: "bg-warning-mute", accent: "text-warning-dark", base: "text-warning-base" },
  error: { box: "bg-error-mute", accent: "text-error-dark", base: "text-error-base" },
  info: { box: "bg-info-mute", accent: "text-info-dark", base: "text-info-base" },
  primary: { box: "bg-primary-mute", accent: "text-primary-dark", base: "text-primary-base" },
  success: { box: "bg-success-mute", accent: "text-success-dark", base: "text-success-base" },
  neutral: { box: "bg-bg-surface", accent: "text-text-sub", base: "text-text-soft" },
} as const;

const iconStyles = {
  line: { weight: "regular", color: "accent" },
  fill: { weight: "fill", color: "base" },
} as const;

const sizes = {
  md: { box: "items-start gap-3 py-3.5", icon: "size-5", stack: "", title: "text-label-md", text: "text-paragraph-sm" },
  sm: { box: "items-start gap-3 py-3", icon: "size-5", stack: "", title: "text-label-md", text: "text-label-sm font-normal" },
  compact: { box: "items-center gap-2.5 py-3", icon: "size-4.5", stack: "", title: "text-label-md", text: "text-label-sm font-normal" },
  note: { box: "items-start gap-2.5 rounded-lg px-3.5 py-3", icon: "size-4.5 mt-px", stack: "", title: "text-label-md", text: "text-paragraph-sm" },
  "note-sm": { box: "items-start gap-2.5 rounded-lg px-3.5 py-3", icon: "size-4 mt-px", stack: "", title: "text-label-md", text: "text-caption-md font-medium" },
  caption: { box: "items-start gap-2.5 rounded-lg px-3.5 py-3", icon: "size-4.5", stack: "", title: "text-label-md", text: "text-caption-md font-medium" },
  banner: {
    box: "flex-col items-start gap-3 py-3.5 @3xl:flex-row @3xl:items-center",
    icon: "size-5",
    stack: "gap-0.5",
    title: "text-label-md",
    text: "text-paragraph-sm",
  },
  "banner-sm": {
    box: "flex-col items-start gap-3 px-5 py-3.5 @3xl:flex-row @3xl:items-center @3xl:gap-3.5",
    icon: "size-5.5",
    stack: "gap-0.5",
    title: "text-label-sm",
    text: "text-caption-md",
  },
} as const;

export type CalloutTone = keyof typeof tones;

export function Callout({
  tone,
  icon: CalloutIcon,
  title,
  size = "md",
  iconStyle = "line",
  action,
  children,
  className,
}: {
  tone: CalloutTone;
  size?: keyof typeof sizes;
  iconStyle?: keyof typeof iconStyles;
  icon: Icon;
  title?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex rounded-xl px-4", sizes[size].box, tones[tone].box, className)}>
      <CalloutIcon
        aria-hidden
        weight={iconStyles[iconStyle].weight}
        className={cn("shrink-0", sizes[size].icon, tones[tone][iconStyles[iconStyle].color])}
      />
      <div className={cn("flex min-w-0 flex-1 flex-col", sizes[size].stack)}>
        {title ? <p className={cn(sizes[size].title, "font-semibold", tones[tone].accent)}>{title}</p> : null}
        <div className={cn(sizes[size].text, title ? "text-text-sub" : tones[tone].accent)}>{children}</div>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
