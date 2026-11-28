import type { Metadata } from "next";
import { NotificationFeed } from "@/components/notifications/notifications";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: PageProps<"/notifications">) {
  const { state } = await searchParams;
  return <NotificationFeed empty={state === "empty"} />;
}
