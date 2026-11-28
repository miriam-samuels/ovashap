import type { Metadata } from "next";
import { SaveAddress } from "@/components/withdraw/save-address";

export const metadata: Metadata = { title: "Confirm the new address" };

export default async function SaveAddressPage({ params }: PageProps<"/withdraw/save/[id]">) {
  const { id } = await params;
  return <SaveAddress withdrawalId={id} />;
}
