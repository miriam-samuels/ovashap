import type { Metadata } from "next";
import { WithdrawResult } from "@/components/withdraw/withdraw-result";

export const metadata: Metadata = { title: "Withdrawal" };

export default async function WithdrawResultPage({ params }: PageProps<"/withdraw/result/[id]">) {
  const { id } = await params;
  return <WithdrawResult id={id} />;
}
