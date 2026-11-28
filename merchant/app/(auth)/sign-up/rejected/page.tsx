import type { Metadata } from "next";
import { AuthCentered } from "@/components/auth/auth-layout";
import { ApplicationRejected } from "@/components/auth/application-status";

export const metadata: Metadata = { title: "Application not approved" };

export default function ApplicationRejectedPage() {
  return (
    <AuthCentered>
      <ApplicationRejected />
    </AuthCentered>
  );
}
