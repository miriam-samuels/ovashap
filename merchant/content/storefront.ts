import { ROUTES } from "@/constants/routes";

export const STOREFRONT_TABS = [
  { href: ROUTES.storefront.branding, label: "Branding" },
  { href: ROUTES.storefront.webAddress, label: "Web address" },
  { href: ROUTES.storefront.share, label: "Share" },
] as const;

export type Brand = {
  name: string;
  pageTitle: string;
  tagline: string;
  color: string;
  logoSrc?: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  supportEmail: string;
  replyTime: string;
};

export const MAX_TAGLINE = 80;
export const MAX_LOGO_BYTES = 2 * 1024 * 1024;

export const STOREFRONT_HOST = "ovashap.app";
export const storeAddress = (subdomain: string) => `${subdomain}.${STOREFRONT_HOST}`;

export type DomainStatus = "none" | "invalid" | "entered" | "dns" | "verifying" | "failed" | "active";

export const DOMAIN_PATTERN = /^[a-z0-9-]+(\.[a-z0-9-]+)+$/i;

export const dnsName = (domain: string) => domain.split(".")[0] ?? "";

export const shareText = (name: string, url: string) =>
  `Sell your USDT, USDC, BTC and ETH with ${name} and get paid straight to your bank account. Sign up here: ${url}`;
