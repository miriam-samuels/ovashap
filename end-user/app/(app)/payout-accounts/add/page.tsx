import type { Metadata } from "next";
import { AddPayoutAccount } from "@/components/payout/add-payout-account";
import { FIATS } from "@/content/wallet";

export const metadata: Metadata = { title: "Add a payout account" };

export default async function AddPayoutAccountPage({ searchParams }: PageProps<"/payout-accounts/add">) {
  const { currency } = await searchParams;
  return <AddPayoutAccount currency={FIATS.find((value) => value === currency) ?? "NGN"} />;
}
