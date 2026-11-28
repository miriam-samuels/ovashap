import { TAB_BAR_CLEARANCE, TabBar } from "@/components/shell/tab-bar";

export default function TabsLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className={`flex flex-1 flex-col ${TAB_BAR_CLEARANCE}`}>{children}</div>
      <TabBar />
    </>
  );
}
