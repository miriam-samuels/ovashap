import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

const sizes = {
  sm: { box: "size-8 rounded-md text-label-xs", px: 32 },
  md: { box: "size-12 rounded-lg text-label-lg", px: 48 },
  lg: { box: "size-16 rounded-xl text-heading-sm", px: 64 },
} as const;

export function MerchantLogo({
  initials,
  src,
  color,
  size = "sm",
  className,
}: {
  initials: string;
  src?: string;
  color?: string;
  size?: keyof typeof sizes;
  className?: string;
}) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={sizes[size].px}
        height={sizes[size].px}
        unoptimized
        className={cn("shrink-0 object-cover", sizes[size].box, className)}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={color ? { backgroundColor: color } : undefined}
      className={cn(
        "grid shrink-0 place-items-center bg-primary-base font-bold text-text-inverse",
        sizes[size].box,
        className,
      )}
    >
      {initials}
    </span>
  );
}
