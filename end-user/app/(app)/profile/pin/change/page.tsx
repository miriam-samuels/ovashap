import type { Metadata } from "next";
import { ChangePin } from "@/components/profile/pin-flows";

export const metadata: Metadata = { title: "Change PIN" };

export default function ChangePinPage() {
  return <ChangePin />;
}
