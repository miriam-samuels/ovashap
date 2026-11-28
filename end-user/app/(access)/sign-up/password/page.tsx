import type { Metadata } from "next";
import { SignUpPassword } from "@/components/access/sign-up-forms";

export const metadata: Metadata = { title: "Create a password" };

export default function SignUpPasswordPage() {
  return <SignUpPassword />;
}
