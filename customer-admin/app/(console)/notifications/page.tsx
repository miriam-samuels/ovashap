import type { Metadata } from "next";
import { Page, PageHeader } from "@/components/layout/page";
import { NotificationList } from "@/components/notifications/notification-list";

export const metadata: Metadata = { title: "Notifications" };

export default function NotificationsPage() {
  return (
    <Page>
      <PageHeader title="Notifications" />
      <NotificationList />
    </Page>
  );
}
