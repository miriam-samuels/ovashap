import type { Metadata } from "next";
import { ForgotPasswordEmail } from "@/components/access/forgot-password-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return <ForgotPasswordEmail />;
}
