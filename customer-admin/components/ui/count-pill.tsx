import { cn } from "@/lib/cn";

const tones = {
  shell: "bg-shell-layer text-shell-text",
  default: "bg-bg-subtle text-text-sub",
  primary: "bg-primary-base text-text-inverse",
} as const;

export function CountPill({
  count,
  tone = "default",
  className,
}: {
  count: number;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5 shrink-0 items-center rounded-full px-2 text-label-xs font-semibold",
        tones[tone],
        className,
      )}
    >
      {count.toLocaleString("en-US")}
    </span>
  );
}
