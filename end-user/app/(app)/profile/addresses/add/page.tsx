import type { Metadata } from "next";
import { AddAddress } from "@/components/profile/withdrawal-addresses";

export const metadata: Metadata = { title: "Add address" };

export default function AddAddressPage() {
  return <AddAddress />;
}
