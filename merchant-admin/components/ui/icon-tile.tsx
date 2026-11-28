import type { Icon } from "@phosphor-icons/react";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const tones: Record<Tone, string> = {
  neutral: "bg-bg-layer text-text-sub",
  primary: "bg-primary-mute text-primary-base",
  secondary: "bg-secondary-mute text-secondary-base",
  success: "bg-success-mute text-success-base",
  warning: "bg-warning-mute text-warning-dark",
  error: "bg-error-mute text-error-base",
  info: "bg-info-mute text-info-base",
};

const sizes = {
  sm: { tile: "size-8", icon: "size-4.5" },
  md: { tile: "size-10", icon: "size-5" },
  lg: { tile: "size-12", icon: "size-6" },
  xl: { tile: "size-16", icon: "size-7" },
} as const;

export type IconTileSize = keyof typeof sizes;

type IconTileProps = {
  icon: Icon;
  tone?: Tone;
  size?: IconTileSize;
  className?: string;
  iconClassName?: string;
};

export function IconTile({
  icon: TileIcon,
  tone = "primary",
  size = "md",
  className,
  iconClassName,
}: IconTileProps) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-full",
        tones[tone],
        sizes[size].tile,
        className,
      )}
    >
      <TileIcon aria-hidden className={cn(sizes[size].icon, iconClassName)} />
    </span>
  );
}
