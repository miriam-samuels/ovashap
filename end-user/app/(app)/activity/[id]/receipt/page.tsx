import type { Metadata } from "next";
import { ActivityDetail } from "@/components/activity/activity-detail";

export const metadata: Metadata = { title: "Receipt" };

export default async function ReceiptPage({ params }: PageProps<"/activity/[id]/receipt">) {
  const { id } = await params;
  return <ActivityDetail id={id} receipt />;
}
