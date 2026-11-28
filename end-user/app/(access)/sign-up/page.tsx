import type { Metadata } from "next";
import { SignUpDetails } from "@/components/access/sign-up-forms";

export const metadata: Metadata = { title: "Create your account" };

export default function SignUpPage() {
  return <SignUpDetails />;
}
