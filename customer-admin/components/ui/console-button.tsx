import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";

const hierarchies = {
  primary: "bg-secondary-base text-text-inverse hover:bg-secondary-base/90 disabled:bg-secondary-base/35 disabled:text-text-inverse",
  secondary: "border border-secondary-base bg-bg-default font-normal text-secondary-base hover:bg-secondary-base/10 disabled:border-secondary-base/35 disabled:bg-bg-default disabled:text-secondary-base/50",
  outline: "border border-stroke-soft bg-bg-default text-text-strong hover:bg-bg-layer disabled:bg-bg-default",
  danger: "bg-pink-base text-text-inverse hover:bg-pink-base/90 disabled:bg-pink-base/35 disabled:text-text-inverse",
  "soft-danger": "bg-pink-mute text-pink-base hover:bg-pink-base/15 disabled:bg-pink-mute",
  blue: "bg-primary-base text-text-inverse hover:bg-primary-base/90 disabled:bg-primary-base/35 disabled:text-text-inverse",
  ghost: "text-secondary-base hover:bg-secondary-base/10 disabled:bg-transparent",
} as const;

const sizes = {
  lg: "h-12 px-6 text-card-title",
  md: "h-10 px-4 text-card-title",
  sm: "h-8 px-3 text-caption-main",
} as const;

export type ConsoleButtonHierarchy = keyof typeof hierarchies;

export function ConsoleButton({
  hierarchy = "primary",
  size = "md",
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "hierarchy" | "size"> & {
  hierarchy?: ConsoleButtonHierarchy;
  size?: keyof typeof sizes;
}) {
  return (
    <Button
      size={size === "sm" ? "sm" : "md"}
      iconClassName={size === "sm" ? "size-4" : "size-4.5"}
      className={cn("rounded-xs font-bold disabled:shadow-none focus-visible:ring-secondary-base", hierarchies[hierarchy], sizes[size], className)}
      {...props}
    />
  );
}
