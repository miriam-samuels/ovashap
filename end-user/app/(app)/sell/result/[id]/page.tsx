import type { Metadata } from "next";
import { SellResult } from "@/components/sell/sell-result";

export const metadata: Metadata = { title: "Sale" };

export default async function SellResultPage({ params }: PageProps<"/sell/result/[id]">) {
  const { id } = await params;
  return <SellResult id={id} />;
}
