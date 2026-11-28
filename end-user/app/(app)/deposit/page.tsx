import type { Metadata } from "next";
import { ChooseCoin } from "@/components/deposit/choose-coin";

export const metadata: Metadata = { title: "Deposit crypto" };

export default async function DepositPage({ searchParams }: PageProps<"/deposit">) {
  const { q } = await searchParams;
  return <ChooseCoin initialQuery={typeof q === "string" ? q : ""} />;
}
