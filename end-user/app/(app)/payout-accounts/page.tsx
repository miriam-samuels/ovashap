import type { Metadata } from "next";
import { PayoutAccounts } from "@/components/payout/payout-accounts";
import { FIATS } from "@/content/wallet";

export const metadata: Metadata = { title: "Payout accounts" };

export default async function PayoutAccountsPage({ searchParams }: PageProps<"/payout-accounts">) {
  const { saved } = await searchParams;
  return <PayoutAccounts saved={FIATS.find((value) => value === saved)} />;
}
