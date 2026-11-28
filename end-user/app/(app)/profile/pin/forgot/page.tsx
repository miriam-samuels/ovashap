import type { Metadata } from "next";
import { ForgotPin } from "@/components/profile/pin-flows";

export const metadata: Metadata = { title: "Reset your PIN" };

export default function ForgotPinPage() {
  return <ForgotPin />;
}
