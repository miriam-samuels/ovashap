import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { ChooseNetwork } from "@/components/deposit/choose-network";
import { ROUTES } from "@/constants/routes";
import { COINS, DEPOSIT_COINS, isCoin } from "@/content/wallet";

export const dynamicParams = false;

export function generateStaticParams() {
  return DEPOSIT_COINS.map((coin) => ({ coin }));
}

export const metadata: Metadata = { title: "Choose a network" };

export default async function DepositCoinPage({ params }: PageProps<"/deposit/[coin]">) {
  const { coin } = await params;
  if (!isCoin(coin)) notFound();
  const networks = COINS[coin].networks;
  if (networks.length === 1) redirect(ROUTES.depositAddress(coin, networks[0]));
  return <ChooseNetwork coin={coin} />;
}
