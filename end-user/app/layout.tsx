import type { Metadata, Viewport } from "next";
import { AppProviders } from "@/components/providers/app-providers";
import { ServiceWorker } from "@/components/pwa/service-worker";
import { MerchantProvider } from "@/components/providers/merchant-provider";
import { brandColors } from "@/lib/brand-color";
import { getStorefront } from "@/lib/storefront";
import { site } from "@/content/site";
import { THEME_COLORS, themeScript } from "@/lib/theme";
import { fontVariables } from "./fonts";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const merchant = await getStorefront();
  return { ...metadata, title: { default: merchant.name, template: `%s · ${merchant.name}` } };
}

const metadata: Metadata = {
  description: site.description,
  applicationName: site.name,
  appleWebApp: {
    capable: true,
    title: site.name,
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const merchant = await getStorefront();
  const brand = merchant.status === "ACTIVE" && /^#[0-9a-f]{6}$/i.test(merchant.color) ? merchant.color : null;
  return (
    <html
      lang="en"
      className={`${fontVariables} h-full antialiased`}
      suppressHydrationWarning
      {...(brand
        ? { "data-brand": "", style: { "--brand": brandColors(brand).light, "--brand-dark": brandColors(brand).dark } as React.CSSProperties }
        : {})}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-dvh flex-col pt-[env(safe-area-inset-top)] pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)]">
        <AppProviders>
          <MerchantProvider value={merchant}>
          <main className="mx-auto flex w-full max-w-110 flex-1 flex-col bg-bg-default sm:border-x sm:border-stroke-soft">
            {children}
          </main>
          </MerchantProvider>
        </AppProviders>
        <ServiceWorker />
      </body>
    </html>
  );
}
