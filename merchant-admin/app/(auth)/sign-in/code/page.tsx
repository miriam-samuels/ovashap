import type { Metadata } from "next";
import { EmailCodeForm } from "@/components/auth/auth-forms";

export const metadata: Metadata = { title: "Enter your sign-in code" };

export default function Page() {
  return <EmailCodeForm />;
}
