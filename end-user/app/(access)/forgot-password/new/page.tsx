import type { Metadata } from "next";
import { NewPasswordForm } from "@/components/access/forgot-password-forms";

export const metadata: Metadata = { title: "Create a new password" };

export default function NewPasswordPage() {
  return <NewPasswordForm />;
}
