import type { Metadata } from "next";
import { PendingApproval } from "@/components/access/pending-approval";

export const metadata: Metadata = { title: "Waiting for approval" };

export default function PendingPage() {
  return <PendingApproval />;
}
