import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

export type Rail = "NGN" | "ZAR" | "USDT";

const art = {
  NGN: { src: "/flags/NG.svg", flag: true },
  ZAR: { src: "/flags/ZA.svg", flag: true },
  USDT: { src: "/coins/usdt-teal.svg", flag: false },
} as const;

const sizes = {
  sm: { box: "size-4", flag: "h-2.75 w-4" },
  md: { box: "size-6", flag: "h-4 w-6" },
} as const;

export function RailMark({ rail, size = "md", className }: { rail: Rail; size?: keyof typeof sizes; className?: string }) {
  const { src, flag } = art[rail];
  return (
    <span className={cn("grid shrink-0 place-items-center", sizes[size].box, className)}>
      <Image
        src={src}
        alt=""
        width={24}
        height={flag ? 16 : 24}
        unoptimized
        className={cn(flag ? cn(sizes[size].flag, "object-cover") : "size-full")}
      />
    </span>
  );
}
