import { cn } from "@/lib/cn";
import { SmartLink } from "@/components/ui/smart-link";

const hierarchies = {
  primary: "bg-primary-base text-text-inverse hover:bg-primary-strong",
  outline: "border border-stroke-mild bg-bg-default text-text-strong hover:bg-bg-layer",
  solid: "bg-button-solid text-text-inverse hover:opacity-90",
  white: "bg-white text-primary-strong hover:bg-primary-soft",
  glass: "border border-white/30 bg-white/12 text-white hover:bg-white/20",
} as const;

const sizes = {
  sm: "h-11 px-5 text-label-md",
  md: "h-12 px-6 text-label-lg",
  lg: "h-13 px-6.5 text-label-lg",
} as const;

export const buttonClass = (hierarchy: keyof typeof hierarchies = "primary", size: keyof typeof sizes = "md") =>
  cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-colors",
    "outline-none focus-visible:ring-2 focus-visible:ring-primary-base focus-visible:ring-offset-2 focus-visible:ring-offset-transparent",
    hierarchies[hierarchy],
    sizes[size],
  );

type ButtonLinkProps = {
  href: string;
  hierarchy?: keyof typeof hierarchies;
  size?: keyof typeof sizes;
  className?: string;
  children: React.ReactNode;
};

export function ButtonLink({ href, hierarchy, size, className, children }: ButtonLinkProps) {
  return (
    <SmartLink href={href} className={cn(buttonClass(hierarchy, size), className)}>
      {children}
    </SmartLink>
  );
}
