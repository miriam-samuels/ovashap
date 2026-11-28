import type { Metadata } from "next";
import { PinSettings } from "@/components/profile/pin-settings";

export const metadata: Metadata = { title: "Transaction PIN" };

export default async function PinPage({ searchParams }: PageProps<"/profile/pin">) {
  const { changed, state } = await searchParams;
  return <PinSettings changed={changed === "1" || state === "changed"} />;
}
