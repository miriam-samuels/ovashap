export const ROUTES = {
  home: "/",
} as const;

export const SECTIONS = {
  problem: "problem",
  solution: "solution",
  rates: "rates",
  customers: "customers",
  merchants: "merchants",
  features: "features",
  howItWorks: "how-it-works",
  getTheApp: "get-the-app",
  reviews: "reviews",
  faq: "faq",
} as const;

export type SectionId = (typeof SECTIONS)[keyof typeof SECTIONS];

export const anchor = (section: SectionId) => `#${section}`;

const CUSTOMER_APP_URL = process.env.NEXT_PUBLIC_CUSTOMER_APP_URL ?? "https://ovashap-user.netlify.app";
const MERCHANT_APP_URL = process.env.NEXT_PUBLIC_MERCHANT_APP_URL ?? "https://ovashap-merchant.netlify.app";
const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@ovashap.com";
const SALES_EMAIL = process.env.NEXT_PUBLIC_SALES_EMAIL ?? SUPPORT_EMAIL;

export const EXTERNAL = {
  appStore: process.env.NEXT_PUBLIC_APP_STORE_URL ?? CUSTOMER_APP_URL,
  playStore: process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? CUSTOMER_APP_URL,
  appDownload: process.env.NEXT_PUBLIC_APP_DOWNLOAD_URL ?? CUSTOMER_APP_URL,
  merchantSignUp: `${MERCHANT_APP_URL}/sign-up`,
  supportEmail: SUPPORT_EMAIL,
  support: `mailto:${SUPPORT_EMAIL}`,
  sales: `mailto:${SALES_EMAIL}?subject=${encodeURIComponent("Ovashap for Merchants")}`,
  x: process.env.NEXT_PUBLIC_X_URL,
  linkedin: process.env.NEXT_PUBLIC_LINKEDIN_URL,
  instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL,
} as const;

export const isExternal = (href: string) => /^(https?:|mailto:)/.test(href);
