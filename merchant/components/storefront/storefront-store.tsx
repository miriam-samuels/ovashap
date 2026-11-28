"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { createContext, useCallback, useContext, useMemo } from "react";
import { useMyMerchant, useUpdateBranding } from "@/api/settings/settings";
import { type ApiCustomDomain, useChangeSlug, useCustomDomain, useCustomDomainAction, useStorefrontAddress } from "@/api/storefront/storefront";
import { BRAND_SWATCHES } from "@/content/auth";
import { type Brand, type DomainStatus, storeAddress } from "@/content/storefront";

export type CustomDomain = {
  name: string;
  status: DomainStatus;
  record?: { type: string; name: string; value: string } | null;
  api?: ApiCustomDomain;
};

type Store = {
  brand: Brand;
  loading: boolean;
  saveBrand: (brand: Brand) => Promise<void>;
  subdomain: string;
  setSubdomain: (subdomain: string) => Promise<void>;
  domain: CustomDomain;
  addDomain: (hostname: string) => Promise<void>;
  verifyDomain: () => Promise<void>;
  removeDomain: () => Promise<void>;
};

const StorefrontContext = createContext<Store | null>(null);

const DOMAIN_STATUS: Record<string, DomainStatus> = { PENDING_DNS: "dns", VERIFYING: "verifying", FAILED: "failed", ACTIVE: "active" };

const NO_BRAND: Brand = { name: "", pageTitle: "", tagline: "", color: BRAND_SWATCHES[0], supportEmail: "", replyTime: "" };

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const merchant = useMyMerchant();
  const address = useStorefrontAddress().data;
  const custom = useCustomDomain().data;
  const { mutateAsync: updateBranding } = useUpdateBranding();
  const { mutateAsync: changeSlug } = useChangeSlug();
  const { mutateAsync: domainAction } = useCustomDomainAction();

  const m = merchant.data;
  const brand = useMemo<Brand>(
    () =>
      m
        ? {
            name: m.name,
            pageTitle: m.pageTitle ?? "",
            tagline: m.tagline ?? "",
            color: m.primaryColor,
            logoSrc: m.logoUrl ?? undefined,
            logoUrl: m.logoUrl,
            faviconUrl: m.faviconUrl,
            supportEmail: m.supportEmail ?? "",
            replyTime: m.supportReplyTime ?? "",
          }
        : NO_BRAND,
    [m],
  );

  const saveBrand = useCallback(
    async (next: Brand) => {
      if (!m) return;
      await updateBranding({
        current: m,
        changes: {
          name: next.name.trim(),
          pageTitle: next.pageTitle.trim() || null,
          tagline: next.tagline.trim() || null,
          primaryColor: next.color,
          logoUrl: next.logoUrl ?? null,
          faviconUrl: next.faviconUrl ?? null,
          supportEmail: next.supportEmail.trim() || null,
          supportReplyTime: next.replyTime.trim() || null,
        },
      });
    },
    [m, updateBranding],
  );

  const subdomain = address?.slug ?? m?.slug ?? "";
  const setSubdomain = useCallback(
    async (slug: string) => {
      if (address) await changeSlug({ slug, expectedVersion: address.version });
    },
    [address, changeSlug],
  );

  const live = custom && custom.status !== "REMOVED" ? custom : null;
  const domain = useMemo<CustomDomain>(
    () => (live ? { name: live.hostname, status: DOMAIN_STATUS[live.status] ?? "dns", record: live.record, api: live } : { name: "", status: "none" }),
    [live],
  );
  const addDomain = useCallback(async (hostname: string) => void (await domainAction({ action: "add", hostname: hostname.trim().toLowerCase() })), [domainAction]);
  const verifyDomain = useCallback(async () => {
    if (live) await domainAction({ action: "verify", domain: live });
  }, [live, domainAction]);
  const removeDomain = useCallback(async () => {
    if (live) await domainAction({ action: "remove", domain: live });
  }, [live, domainAction]);

  const value = useMemo(
    () => ({ brand, loading: merchant.isPending, saveBrand, subdomain, setSubdomain, domain, addDomain, verifyDomain, removeDomain }),
    [brand, merchant.isPending, saveBrand, subdomain, setSubdomain, domain, addDomain, verifyDomain, removeDomain],
  );
  return <StorefrontContext.Provider value={value}>{children}</StorefrontContext.Provider>;
}

export function useStorefront() {
  const store = useContext(StorefrontContext);
  if (!store) throw new Error("Storefront components need <StorefrontProvider> (app/(merchant)/layout.tsx).");
  return store;
}

export function useStoreAddress() {
  return storeAddress(useStorefront().subdomain);
}

export function useLiveAddress() {
  const { subdomain, domain } = useStorefront();
  return domain.status === "active" && domain.name ? domain.name : storeAddress(subdomain);
}

export function StoreAddress() {
  const { subdomain } = useStorefront();
  if (!subdomain) return <Skeleton className="inline-block h-3.5 w-36 align-middle" />;
  return <>{storeAddress(subdomain)}</>;
}
