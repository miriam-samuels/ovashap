import { cn } from "@/lib/cn";

export function Chip({ selected = false, className, ...props }: React.ComponentProps<"button"> & { selected?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-label-sm font-medium whitespace-nowrap",
        "transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
        selected ? "bg-primary-mute text-primary-base" : "bg-bg-layer text-text-sub hover:text-text-strong",
        className,
      )}
      {...props}
    />
  );
}
