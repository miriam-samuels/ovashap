import type { Metadata } from "next";
import { WithdrawAmount } from "@/components/withdraw/withdraw-amount";

export const metadata: Metadata = { title: "How much?" };

export default function WithdrawAmountPage() {
  return <WithdrawAmount />;
}
