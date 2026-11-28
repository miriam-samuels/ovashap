import { MobileHeader } from "@/components/shell/mobile-header";
import { MobileNav } from "@/components/shell/mobile-nav";
import { Sidebar } from "@/components/shell/sidebar";
import { SidebarProvider } from "@/components/shell/sidebar-context";
import { TopBar } from "@/components/shell/top-bar";

export function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <SidebarProvider>
      <div className="flex min-h-dvh w-full bg-bg-default lg:bg-shell-bg">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <TopBar />
          <MobileHeader />
          <main
            id="content"
            className="flex-1 bg-bg-default lg:mr-3 lg:mb-3 lg:rounded-2xl"
          >
            {children}
          </main>
        </div>
      </div>
      <MobileNav />
    </SidebarProvider>
  );
}
