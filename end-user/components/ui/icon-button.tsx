import type { Icon } from "@phosphor-icons/react";
import { Slot } from "radix-ui";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

const tones = {
  primary: "bg-primary-base text-text-inverse hover:bg-primary-base/90",
  neutral: "bg-bg-layer text-text-strong hover:bg-bg-subtle",
  muted: "bg-bg-layer text-text-sub hover:bg-bg-subtle hover:text-text-strong",
  outline: "border border-stroke-soft bg-bg-default text-text-strong hover:bg-bg-layer",
  raised: "bg-bg-default text-text-strong shadow-xs hover:bg-bg-layer",
  tertiary: "text-primary-base hover:bg-primary-mute",
} as const;

const sizes = {
  sm: { box: "size-8", icon: "size-5" },
  "sm-plus": { box: "size-9", icon: "size-4.5" },
  md: { box: "size-10", icon: "size-6" },
  lg: { box: "size-11", icon: "size-5" },
} as const;

type IconButtonProps = React.ComponentProps<"button"> & {
  icon: Icon;
  label: string;
  tone?: keyof typeof tones;
  size?: keyof typeof sizes;
  iconClassName?: string;
  asChild?: boolean;
  loading?: boolean;
};

export function IconButton({
  icon: ButtonIcon,
  label,
  tone = "neutral",
  size = "md",
  iconClassName,
  asChild = false,
  loading = false,
  className,
  children,
  disabled,
  ...props
}: IconButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      aria-label={label}
      className={cn(
        "grid shrink-0 place-items-center rounded-full transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-primary-base",
        tones[tone],
        sizes[size].box,
        loading && "pointer-events-none cursor-progress",
        className,
      )}
      disabled={loading ? undefined : disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      type={asChild ? undefined : "button"}
      {...props}
    >
      {loading ? (
        <Spinner className={cn(sizes[size].icon, "scale-75")} />
      ) : (
        <ButtonIcon aria-hidden className={cn(sizes[size].icon, iconClassName)} />
      )}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Component>
  );
}
