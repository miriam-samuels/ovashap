import type { Metadata } from "next";
import { WithdrawCoins } from "@/components/withdraw/withdraw-coins";

export const metadata: Metadata = { title: "Withdraw crypto" };

export default function WithdrawPage() {
  return <WithdrawCoins />;
}
