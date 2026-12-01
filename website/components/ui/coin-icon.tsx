import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";
import type { Coin } from "@/content/rates";
import usdt from "@/public/coins/usdt.svg";
import btc from "@/public/coins/btc.svg";
import eth from "@/public/coins/eth.svg";
import usdc from "@/public/coins/usdc.svg";

const coinArt = { USDT: usdt, BTC: btc, ETH: eth, USDC: usdc } as const;

export function CoinIcon({ coin, className }: { coin: Coin; className?: string }) {
  return <Image src={coinArt[coin]} alt="" aria-hidden className={cn("aspect-square size-6.5 shrink-0", className)} />;
}
