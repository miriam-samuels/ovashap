import { cn } from "@/lib/cn";

const tones = {
  neutral: "bg-bg-subtle text-text-muted",
  secondary: "bg-secondary-mute text-secondary-text",
  primary: "bg-primary-soft text-primary-deep",
  glass: "bg-white/10 text-primary-pale",
} as const;

export function Tag({ tone = "neutral", className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-caption-md font-semibold whitespace-nowrap", tones[tone], className)}>
      {children}
    </span>
  );
}
