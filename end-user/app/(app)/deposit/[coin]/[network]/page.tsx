import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { type AddressDemo, DepositAddress } from "@/components/deposit/deposit-address";
import { COINS, isCoin, isNetwork } from "@/content/wallet";

export async function generateMetadata({ params }: PageProps<"/deposit/[coin]/[network]">): Promise<Metadata> {
  const { coin } = await params;
  return { title: isCoin(coin) ? `Your ${coin} address` : "Deposit address" };
}

const DEMOS: readonly AddressDemo[] = ["copied", "networks"];

export default async function DepositAddressPage({ params, searchParams }: PageProps<"/deposit/[coin]/[network]">) {
  const [{ coin, network }, { state }] = await Promise.all([params, searchParams]);
  if (!isCoin(coin) || !isNetwork(network) || !COINS[coin].networks.includes(network)) notFound();
  const demo = DEMOS.find((value) => value === state);
  return <DepositAddress coin={coin} network={network} demo={demo} />;
}
