export const SETTINGS_TABS: readonly { slug: "" | "defaults" | "alerts" | "email-sender" | "security"; label: string; hidden?: boolean }[] = [
  { slug: "", label: "Merchant signup link" },
  { slug: "defaults", label: "Platform defaults" },
  { slug: "alerts", label: "Alert levels" },
  { slug: "email-sender", label: "Email sender", hidden: true },
  { slug: "security", label: "Profile & security" },
];

export const isSettingsTabHidden = (slug: SettingsTabSlug) => SETTINGS_TABS.some((tab) => tab.slug === slug && tab.hidden);

export type SettingsTabSlug = (typeof SETTINGS_TABS)[number]["slug"];

export const FILE_TYPES = ["JPG", "PNG", "HEIC", "MP4", "MOV", "PDF"] as const;
export const DEFAULT_MAX_FILE_MB = "25";

export const SENDING_DOMAIN = "mail.storefront-notify.com";

export const DNS_RECORDS: readonly { type: "TXT" | "CNAME"; name: string; value: string }[] = [
  { type: "TXT", name: "mail", value: "v=spf1 include:_spf.mailprovider.example ~all" },
  { type: "CNAME", name: "k1._domainkey.mail", value: "dkim.mailprovider.example" },
  { type: "CNAME", name: "bounce.mail", value: "bounces.mailprovider.example" },
];

export type Session = { id: string; device: string; where: string; phone: boolean; current: boolean };
