import type { Metadata } from "next";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { ExportAction } from "@/components/layout/export-action";
import { Page, PageHeader } from "@/components/layout/page";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Page>
      <PageHeader
        title="Dashboard"
        actions={
          <ExportAction kind="dashboard" filter={{ period: "DAYS_7" }} />
        }
      />
      <AdminDashboard />
    </Page>
  );
}
