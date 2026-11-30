import { headers } from "next/headers";
import { cache } from "react";

const API_URL = process.env.GRAPHQL_API_URL;
export const MERCHANT_SLUG = process.env.NEXT_PUBLIC_MERCHANT_SLUG ?? "cryptoverse";

const STOREFRONT_HOSTS = (process.env.STOREFRONT_HOSTS ?? "ovashap-user.netlify.app,ovashap.app,localhost")
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter(Boolean);

type RouteInput = { slug: string } | { hostname: string };

async function routeFor(): Promise<RouteInput | null> {
  const host = ((await headers()).get("host") ?? "").split(":")[0].toLowerCase();
  for (const base of STOREFRONT_HOSTS) {
    const slug = host.endsWith(`.${base}`) ? host.slice(0, -(base.length + 1)) : "";
    if (slug && !slug.includes(".")) return { slug };
  }
  const own = host && !STOREFRONT_HOSTS.includes(host) && !/^[\d.]+$/.test(host) && host.includes(".");
  return own ? { hostname: host } : null;
}

const STOREFRONT_ROUTE_QUERY = `
query StorefrontRoute($input: ResolveStorefrontRoute!) {
  storefrontRoute(input: $input) {
    merchant {
      slug
      name
      status
      primaryColor
      logoUrl
      autoApproveCustomers
      pageTitle
      tagline
      supportEmail
      supportReplyTime
    }
  }
}
`;

export type Storefront = {
  slug: string;
  name: string;
  initials: string;
  logoSrc?: string;
  color: string;
  supportEmail: string;
  replyTime: string;
  tagline: string;
  autoApprove: boolean;
  status: string;
};

type ApiWorkspace = {
  slug: string;
  name: string;
  status: string;
  primaryColor: string;
  logoUrl: string | null;
  autoApproveCustomers: boolean;
  pageTitle: string | null;
  tagline: string | null;
  supportEmail: string | null;
  supportReplyTime: string | null;
};

const UNAVAILABLE: Storefront = {
  slug: MERCHANT_SLUG,
  name: "Ovashap",
  initials: "OV",
  color: "#5551FF",
  supportEmail: "",
  replyTime: "",
  tagline: "",
  autoApprove: false,
  status: "UNAVAILABLE",
};

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

async function resolve(input: RouteInput): Promise<ApiWorkspace | null> {
  try {
    const response = await fetch(API_URL!, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operationName: "StorefrontRoute", query: STOREFRONT_ROUTE_QUERY, variables: { input } }),
      next: { revalidate: 300 },
    });
    const { data } = (await response.json()) as { data?: { storefrontRoute: { merchant: ApiWorkspace } | null } };
    return data?.storefrontRoute?.merchant ?? null;
  } catch {
    return null;
  }
}

export const getStorefront = cache(async (): Promise<Storefront> => {
  if (!API_URL) return UNAVAILABLE;
  try {
    const route = await routeFor();
    const w = (route ? await resolve(route) : null) ?? (MERCHANT_SLUG ? await resolve({ slug: MERCHANT_SLUG }) : null);
    if (!w) return UNAVAILABLE;
    return {
      slug: w.slug,
      name: w.name,
      initials: initialsOf(w.name),
      logoSrc: w.logoUrl ?? undefined,
      color: w.primaryColor,
      supportEmail: w.supportEmail ?? "",
      replyTime: w.supportReplyTime ?? "",
      tagline: w.tagline ?? "",
      autoApprove: w.autoApproveCustomers,
      status: w.status,
    };
  } catch {
    return UNAVAILABLE;
  }
});
