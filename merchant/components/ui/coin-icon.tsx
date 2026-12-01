import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";
import type { Coin } from "@/types/dashboard";

const sources: Record<Coin, string> = {
  BTC: "/coins/btc.svg",
  ETH: "/coins/eth.svg",
  USDT: "/coins/usdt.svg",
  USDC: "/coins/usdc.svg",
};

const sizes = {
  xs: "size-[--spacing(4.8)]",
  sm: "size-6",
  list: "size-[--spacing(6.4)]",
  md: "size-8",
  lg: "size-10",
} as const;

export type CoinIconSize = keyof typeof sizes;

export function CoinIcon({
  coin,
  size = "sm",
  ring = false,
  className,
}: {
  coin: Coin;
  size?: CoinIconSize;
  ring?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center overflow-hidden rounded-full",
        sizes[size],
        ring && "border border-bg-default",
        className,
      )}
    >
      <Image
        src={sources[coin]}
        alt={coin}
        width={24}
        height={24}
        unoptimized
        className="aspect-[24/23.922] h-auto w-full"
      />
    </span>
  );
}
