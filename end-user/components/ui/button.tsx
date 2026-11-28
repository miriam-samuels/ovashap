import type { Icon } from "@phosphor-icons/react";
import { Slot } from "radix-ui";
import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/cn";

const hierarchies = {
  primary: "bg-primary-base text-text-inverse hover:bg-primary-base/90",
  secondary: "bg-secondary-base text-text-inverse hover:bg-secondary-base/90",
  neutral: "bg-bg-default text-text-strong shadow-xs hover:bg-bg-layer",
  tertiary: "text-primary-base hover:bg-primary-mute",
  "tertiary-destructive": "text-error-base hover:bg-error-mute",
  "soft-destructive": "bg-error-mute text-error-base hover:bg-error-faint",
  outline: "border border-stroke-mild bg-bg-default text-text-strong hover:bg-bg-layer",
  subtle: "bg-bg-surface text-text-strong hover:bg-bg-layer",
  "outline-destructive":
    "border border-stroke-soft bg-bg-default text-error-base hover:bg-error-mute",
  muted: "bg-bg-layer text-text-strong hover:bg-bg-subtle",
  "muted-destructive": "bg-bg-layer text-error-base hover:bg-error-mute",
  soft: "bg-primary-mute text-primary-base hover:bg-primary-faint",
  warning: "bg-warning-base text-text-inverse hover:bg-warning-base/90",
  destructive: "bg-error-base text-text-inverse hover:bg-error-base/90",
} as const;

const disabledStyles = {
  filled: "disabled:border-transparent disabled:bg-bg-layer disabled:text-text-disabled disabled:shadow-none",
  text: "disabled:text-text-disabled",
} as const;
const textOnly: readonly ButtonHierarchy[] = ["tertiary", "tertiary-destructive"];

const sizes = {
  xs: { root: "h-6 gap-1 px-2.5 text-label-xs", icon: "size-4" },
  sm: { root: "h-8 gap-1.5 px-3 text-label-sm", icon: "size-5" },
  md: { root: "h-10 gap-2 px-4 text-label-md", icon: "size-6" },
  lg: { root: "h-12 gap-2 px-5 text-label-lg", icon: "size-6" },
  xl: { root: "h-14 gap-2.5 px-6 text-label-lg", icon: "size-6" },
} as const;

export type ButtonHierarchy = keyof typeof hierarchies;
export type ButtonSize = keyof typeof sizes;

export const BUTTON_HIERARCHIES = Object.keys(hierarchies) as ButtonHierarchy[];
export const BUTTON_SIZES = Object.keys(sizes) as ButtonSize[];

type ButtonProps = React.ComponentProps<"button"> & {
  hierarchy?: ButtonHierarchy;
  size?: ButtonSize;
  leadingIcon?: Icon;
  trailingIcon?: Icon;
  iconClassName?: string;
  block?: boolean;
  asChild?: boolean;
  loading?: boolean;
};

export function Button({
  hierarchy = "primary",
  size = "md",
  leadingIcon: Leading,
  trailingIcon: Trailing,
  iconClassName,
  block = false,
  asChild = false,
  loading = false,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  const iconClasses = cn("shrink-0", sizes[size].icon, iconClassName);
  const Lead = loading ? null : Leading;

  return (
    <Component
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full font-semibold whitespace-nowrap",
        "transition-colors outline-none",
        "focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2 focus-visible:ring-offset-bg-default",
        "disabled:pointer-events-none",
        hierarchies[hierarchy],
        disabledStyles[textOnly.includes(hierarchy) ? "text" : "filled"],
        sizes[size].root,
        block && "w-full",
        loading && "pointer-events-none cursor-progress",
        className,
      )}
      disabled={loading ? undefined : disabled}
      aria-disabled={loading || undefined}
      aria-busy={loading || undefined}
      type={asChild ? undefined : "button"}
      {...props}
    >
      {loading ? <Spinner className={cn(sizes[size].icon, "scale-75")} /> : null}
      {Lead ? <Lead aria-hidden className={iconClasses} /> : null}
      <Slot.Slottable>{children}</Slot.Slottable>
      {Trailing ? <Trailing aria-hidden className={iconClasses} /> : null}
    </Component>
  );
}
