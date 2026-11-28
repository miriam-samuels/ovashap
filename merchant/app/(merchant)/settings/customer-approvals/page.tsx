import type { Metadata } from "next";
import { CustomerApprovals } from "@/components/settings/customer-approvals";

export const metadata: Metadata = { title: "Customer approvals · Settings" };

export default function CustomerApprovalsPage() {
  return <CustomerApprovals />;
}
