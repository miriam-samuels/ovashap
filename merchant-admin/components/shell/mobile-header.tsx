import { CaretUpDown } from "@phosphor-icons/react/ssr";
import { AdminBadge, Wordmark } from "@/components/brand/brand";
import { NotificationsButton } from "@/components/shell/notifications-button";
import { WorkspaceSheet } from "@/components/shell/workspace-switcher";

export function MobileHeader() {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 bg-bg-surface px-4 pt-[max(--spacing(3),env(safe-area-inset-top))] pb-3 lg:hidden">
      <div className="flex min-w-0 flex-1">
        <WorkspaceSheet>
          <button
            type="button"
            aria-label="Switch workspace"
            className="flex min-w-0 items-center gap-2.5 rounded-full py-2 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <Wordmark />
            <AdminBadge />
            <CaretUpDown aria-hidden className="size-4 shrink-0 text-text-strong" />
          </button>
        </WorkspaceSheet>
      </div>
      <NotificationsButton />
    </header>
  );
}
