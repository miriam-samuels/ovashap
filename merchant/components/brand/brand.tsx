import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const marks = {
  sm: { box: "h-[18.997px] w-[19.072px]", art: "top-[-3.1155px] left-[-3.0935px] h-[25.2263px] w-[25.2686px]" },
  md: { box: "h-[22.591px] w-[22.681px]", art: "top-[-3.705px] left-[-3.679px] h-[29.999px] w-[30.049px]" },
  lg: { box: "h-[29.614px] w-[29.731px]", art: "top-[-4.857px] left-[-4.823px] h-[39.326px] w-[39.392px]" },
} as const;

const words = {
  sm: { gap: "gap-[5.762px]", text: "text-wordmark" },
  md: { gap: "gap-[6.853px]", text: "text-wordmark-md" },
  lg: { gap: "gap-[8.983px]", text: "text-wordmark-hero" },
} as const;

export type BrandSize = keyof typeof marks;

export function LogoMark({ size = "sm", className }: { size?: BrandSize; className?: string }) {
  return (
    <span aria-hidden className={cn("relative block shrink-0", marks[size].box, className)}>
      <span
        className={cn(
          "absolute bg-current [mask-image:url(/brand/logo-mark.svg)] [mask-size:100%_100%] [mask-repeat:no-repeat]",
          marks[size].art,
        )}
      />
    </span>
  );
}

export function Wordmark({ size = "sm", className }: { size?: BrandSize; className?: string }) {
  return (
    <span className={cn("flex items-center text-primary-base", words[size].gap, className)}>
      <LogoMark size={size} />
      <span className={cn("font-bold", words[size].text)}>Ovashap</span>
    </span>
  );
}

export function MerchantBadge() {
  return (
    <Badge tone="secondary" variant="solid" size="sm">
      Merchant
    </Badge>
  );
}

export function LogoTile({ className }: { className?: string }) {
  return (
    <span className={cn("block rounded-lg bg-primary-base p-2.5 text-text-inverse", className)}>
      <LogoMark size="lg" />
    </span>
  );
}
