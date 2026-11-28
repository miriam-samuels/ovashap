import type { Metadata } from "next";
import { WalletActivityTable } from "@/components/sub-accounts/wallet-tables";
import { findWallet } from "@/content/wallets";

export async function generateMetadata(props: PageProps<"/sub-accounts/[wallet]">): Promise<Metadata> {
  const { wallet } = await props.params;
  return { title: `${findWallet(wallet)?.id ?? ""} sub-account` };
}

export default async function WalletActivityPage(props: PageProps<"/sub-accounts/[wallet]">) {
  const { wallet: slug } = await props.params;
  const wallet = findWallet(slug);
  if (!wallet) return null;
  return <WalletActivityTable wallet={wallet.id} />;
}
