import type { Metadata } from "next";
import { WalletCollections } from "@/components/sub-accounts/wallet-tables";
import { findWallet } from "@/content/wallets";

export const metadata: Metadata = { title: "Collections" };

export default async function WalletCollectionsPage(props: PageProps<"/sub-accounts/[wallet]/collections">) {
  const { wallet: slug } = await props.params;
  const wallet = findWallet(slug);
  if (!wallet) return null;
  return <WalletCollections wallet={wallet.id} />;
}
