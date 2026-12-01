import { Image } from "@/components/ui/image";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";

const marks = {
  sm: {
    box: "h-[18.997px] w-[19.072px]",
    art: "top-[-3.1155px] left-[-3.0935px] h-[25.2263px] w-[25.2686px]",
  },
  lg: {
    box: "h-[31.877px] w-[32.003px]",
    art: "top-[-5.228px] left-[-5.191px] h-[42.330px] w-[42.401px]",
  },
} as const;

const words = {
  sm: { gap: "gap-[5.762px]", text: "text-wordmark text-shell-text-strong" },
  lg: { gap: "gap-[9.669px]", text: "text-wordmark-lg text-primary-base" },
} as const;

export type BrandSize = keyof typeof marks;

export function LogoMark({ size = "sm", className }: { size?: BrandSize; className?: string }) {
  return (
    <span className={cn("relative block shrink-0", marks[size].box, className)}>
      <Image
        src="/brand/logo-mark.svg"
        alt=""
        width={25.2686}
        height={25.2263}
        unoptimized
        priority
        className={cn("absolute max-w-none", marks[size].art)}
      />
    </span>
  );
}

export function Wordmark({ size = "sm", className }: { size?: BrandSize; className?: string }) {
  return (
    <span className={cn("flex items-center", words[size].gap, className)}>
      <LogoMark size={size} />
      <span className={cn("font-bold", words[size].text)}>Ovashap</span>
    </span>
  );
}

export function AdminBadge() {
  return (
    <Badge tone="secondary" variant="solid" size="xs">
      Admin
    </Badge>
  );
}
