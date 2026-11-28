import { Slot } from "radix-ui";
import { cn } from "@/lib/cn";

const tones = {
  default: "border border-stroke-soft bg-bg-default",
  warning: "bg-warning-mute",
  layer: "bg-bg-layer",
} as const;

const radii = {
  "2xl": "rounded-2xl",
  "3xl": "rounded-3xl",
} as const;

type CardProps = React.ComponentProps<"div"> & {
  tone?: keyof typeof tones;
  radius?: keyof typeof radii;
  asChild?: boolean;
};

export function Card({
  tone = "default",
  radius = "3xl",
  asChild = false,
  className,
  ...props
}: CardProps) {
  const Component = asChild ? Slot.Root : "div";
  return (
    <Component
      className={cn("flex flex-col overflow-hidden", tones[tone], radii[radius], className)}
      {...props}
    />
  );
}

const descriptions = { md: "text-paragraph-sm", sm: "text-caption-md" } as const;

export function CardHeading({
  title,
  description,
  size = "md",
  className,
}: {
  title: React.ReactNode;
  description?: React.ReactNode;
  size?: keyof typeof descriptions;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <h2 className="text-label-lg font-semibold text-text-strong">{title}</h2>
      {description ? (
        <p className={cn(descriptions[size], "text-text-sub")}>{description}</p>
      ) : null}
    </div>
  );
}
