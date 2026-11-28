import type { Metadata } from "next";
import { ActivityDetail } from "@/components/activity/activity-detail";

export const metadata: Metadata = { title: "Activity" };

export default async function ActivityItemPage({ params }: PageProps<"/activity/[id]">) {
  const { id } = await params;
  return <ActivityDetail id={id} />;
}
