import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const tones: Record<Exclude<Tone, "neutral">, string> = {
  primary: "bg-primary-mute text-primary-dark",
  secondary: "bg-secondary-mute text-secondary-dark",
  warning: "bg-warning-mute text-warning-dark",
  success: "bg-success-mute text-success-dark",
  error: "bg-error-mute text-error-dark",
  info: "bg-info-mute text-info-dark",
};

export type AvatarTone = keyof typeof tones;

const ORDER = Object.keys(tones) as AvatarTone[];

const sizes = {
  sm: "size-8 text-label-xs",
  chat: "size-8 text-label-sm",
  md: "size-10 text-label-md",
  xl: "size-16 text-heading-xs",
  hero: "size-28 border-4 border-bg-default text-avatar-hero",
} as const;

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase();
}

function toneOf(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return ORDER[hash % ORDER.length];
}

export function Avatar({
  name,
  tone,
  size = "sm",
  className,
}: {
  name: string;
  tone?: AvatarTone;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid shrink-0 place-items-center rounded-full font-semibold",
        sizes[size],
        tones[tone ?? toneOf(name)],
        className,
      )}
    >
      {initialsOf(name)}
    </span>
  );
}
