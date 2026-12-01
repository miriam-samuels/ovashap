import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";

const tones = {
  secondary: { tile: "bg-secondary-mute", icon: "text-secondary-deep" },
  primary: { tile: "bg-primary-soft", icon: "text-primary-base" },
} as const;

type FloatCardProps = {
  icon: Icon;
  weight?: "regular" | "fill";
  tone: keyof typeof tones;
  title: string;
  value: string;
  note?: string;
  className?: string;
};

export function FloatCard({ icon: Glyph, weight = "regular", tone, title, value, note, className }: FloatCardProps) {
  return (
    <div className={cn("flex items-center gap-3 rounded-bubble bg-bg-default py-3.5 pr-4.5 pl-3.5 shadow-float", className)}>
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg", tones[tone].tile)}>
        <Glyph aria-hidden weight={weight} className={cn("size-5", tones[tone].icon)} />
      </span>
      <span className="flex flex-col gap-0.5 whitespace-nowrap">
        <span className="text-caption-md text-text-soft">{title}</span>
        <span className="text-label-lg font-bold tracking-tight text-text-strong">{value}</span>
        {note ? <span className="text-caption-sm font-semibold text-secondary-deep">{note}</span> : null}
      </span>
    </div>
  );
}
