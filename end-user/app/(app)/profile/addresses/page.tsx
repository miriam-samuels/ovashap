import type { Metadata } from "next";
import { WithdrawalAddresses } from "@/components/profile/withdrawal-addresses";

export const metadata: Metadata = { title: "Withdrawal addresses" };

export default async function AddressesPage({ searchParams }: PageProps<"/profile/addresses">) {
  const { saved } = await searchParams;
  return <WithdrawalAddresses saved={saved === "1"} />;
}
