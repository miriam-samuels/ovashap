import { BrandingSetupProvider } from "@/components/auth/branding-setup";

export default function BrandingSetupLayout({ children }: LayoutProps<"/sign-up/setup">) {
  return (
    <BrandingSetupProvider>
      <main className="min-h-dvh bg-bg-default">
        <div className="mx-auto flex max-w-360 flex-col gap-8 p-4 sm:p-6 lg:flex-row-reverse lg:items-start lg:p-10">{children}</div>
      </main>
    </BrandingSetupProvider>
  );
}
