import { cn } from "@/lib/cn";

const tones = {
  primary: { pill: "bg-primary-soft text-primary-base", dot: "bg-primary-base" },
  glass: { pill: "bg-white/10 text-white", dot: "bg-secondary-glow" },
} as const;

export function Eyebrow({ tone = "primary", className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  return (
    <p className={cn("inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-overline font-semibold uppercase", tones[tone].pill, className)}>
      <span aria-hidden className={cn("size-1.5 rounded-full", tones[tone].dot)} />
      {children}
    </p>
  );
}
