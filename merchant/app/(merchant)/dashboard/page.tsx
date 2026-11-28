import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { Page } from "@/components/layout/page";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Page>
      <DashboardView />
    </Page>
  );
}
