import { SessionGate } from "@/components/session/session-gate";
import { AdminShell } from "@/components/shell/admin-shell";

export default function AdminLayout({ children }: LayoutProps<"/">) {
  return (
    <SessionGate>
      <AdminShell>{children}</AdminShell>
    </SessionGate>
  );
}
