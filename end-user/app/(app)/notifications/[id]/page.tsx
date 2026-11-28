import type { Metadata } from "next";
import { NotificationDetail } from "@/components/notifications/notifications";

export const metadata: Metadata = { title: "Notification" };

export default async function NotificationPage({ params }: PageProps<"/notifications/[id]">) {
  const { id } = await params;
  return <NotificationDetail id={id} />;
}
