import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

const sizes = {
  sm: "h-4.5 w-auto",
  lg: "h-8 w-auto",
} as const;

export function OvashapLogo({ size = "sm", className }: { size?: keyof typeof sizes; className?: string }) {
  return (
    <Image
      src="/brand/ovashap-logo.svg"
      alt="Ovashap"
      width={84.375}
      height={18}
      unoptimized
      priority
      style={{ width: "auto" }}
      className={cn("shrink-0", sizes[size], className)}
    />
  );
}

export function ConsoleBadge() {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full bg-primary-base px-2 py-0.5 text-caption-main font-semibold text-text-inverse">
      Customers
    </span>
  );
}
