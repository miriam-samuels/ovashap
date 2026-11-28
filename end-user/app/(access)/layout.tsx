import { AccessProvider } from "@/components/access/access-store";
import { StorefrontUnavailable } from "@/components/access/storefront-unavailable";
import { getStorefront } from "@/lib/storefront";

export default async function AccessLayout({ children }: LayoutProps<"/">) {
  const merchant = await getStorefront();
  if (merchant.status !== "ACTIVE") return <StorefrontUnavailable />;
  return <AccessProvider>{children}</AccessProvider>;
}
