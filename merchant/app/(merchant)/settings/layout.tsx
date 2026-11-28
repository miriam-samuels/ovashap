import { Page, PageHeader } from "@/components/layout/page";
import { SettingsNav } from "@/components/settings/settings-nav";

export default function SettingsLayout({ children }: LayoutProps<"/settings">) {
  return (
    <Page>
      <PageHeader title="Settings" />
      <div className="grid grid-cols-1 gap-4 @4xl:grid-cols-[--spacing(62)_minmax(0,1fr)] @4xl:items-start @4xl:gap-6">
        <SettingsNav />
        <div className="flex min-w-0 flex-col gap-6">{children}</div>
      </div>
    </Page>
  );
}
