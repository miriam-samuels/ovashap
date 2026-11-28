import type { Metadata } from "next";
import { ActivityLogTable } from "@/components/activity-log/activity-log-table";
import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Activity log" };

export default function ActivityLogPage() {
  return (
    <Page>
      <PageHeader title="Activity log" actions={<ExportAction kind="activityLog" />} />
      <ActivityLogTable />
    </Page>
  );
}
