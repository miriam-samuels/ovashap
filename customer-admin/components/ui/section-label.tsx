import { cn } from "@/lib/cn";

export function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <p className={cn("text-overline-sm font-semibold text-text-soft uppercase", className)}>
      {children}
    </p>
  );
}
