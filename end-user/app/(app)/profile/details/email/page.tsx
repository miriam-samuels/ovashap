import type { Metadata } from "next";
import { ChangeEmail } from "@/components/profile/personal-details";

export const metadata: Metadata = { title: "Change email" };

export default function ChangeEmailPage() {
  return <ChangeEmail />;
}
