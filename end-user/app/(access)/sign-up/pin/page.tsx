import type { Metadata } from "next";
import { PinSetup } from "@/components/access/pin-setup";

export const metadata: Metadata = { title: "Create your transaction PIN" };

export default function PinPage() {
  return <PinSetup />;
}
