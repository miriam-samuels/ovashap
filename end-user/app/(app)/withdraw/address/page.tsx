import type { Metadata } from "next";
import { WithdrawAddress } from "@/components/withdraw/withdraw-address";

export const metadata: Metadata = { title: "Where are you sending it?" };

export default function WithdrawAddressPage() {
  return <WithdrawAddress />;
}
