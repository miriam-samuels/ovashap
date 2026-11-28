import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CoinDetail } from "@/components/wallet/coin-detail";
import { COIN_ORDER, COINS, isCoin } from "@/content/wallet";

export const dynamicParams = false;

export function generateStaticParams() {
  return COIN_ORDER.map((coin) => ({ coin }));
}

export async function generateMetadata({ params }: PageProps<"/coins/[coin]">): Promise<Metadata> {
  const { coin } = await params;
  return { title: isCoin(coin) ? COINS[coin].name : "Coin" };
}

export default async function CoinPage({ params }: PageProps<"/coins/[coin]">) {
  const { coin } = await params;
  if (!isCoin(coin)) notFound();
  return <CoinDetail coin={coin} />;
}
