import { Sidebar } from "@/components/shell/sidebar";
import { SidebarProvider } from "@/components/shell/sidebar-context";
import { TopBar } from "@/components/shell/top-bar";
import { TourProvider } from "@/components/tour/tour-provider";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <TourProvider>
        <div className="flex min-h-dvh w-full bg-shell-bg">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBar />
            <main id="content" className="flex-1 bg-bg-default lg:mr-3 lg:mb-3 lg:rounded-md">
              {children}
            </main>
          </div>
        </div>
      </TourProvider>
    </SidebarProvider>
  );
}
