export const MERCHANT_STATUSES = ["Pending", "Active", "Rejected", "Suspended"] as const;
export type MerchantStatus = (typeof MERCHANT_STATUSES)[number];

export type StatusFilter = "all" | Lowercase<MerchantStatus>;

export const STATUS_FILTERS: readonly StatusFilter[] = [
  "all",
  ...MERCHANT_STATUSES.map((s) => s.toLowerCase() as Lowercase<MerchantStatus>),
];

export function isStatusFilter(value: unknown): value is StatusFilter {
  return STATUS_FILTERS.includes(value as StatusFilter);
}

export type MerchantApplication = {
  businessName: string;
  email: string;
  phone: string;
  appliedAt: string;
  customDomain: string | null;
  brandColor: string;
};

export type Merchant = {
  id: string;
  name: string;
  initials: string;
  logo?: string;
  domain: string;
  contact: string;
  country: "Nigeria" | "South Africa";
  status: MerchantStatus;
  timeline: string;
  customers: number | null;
  customerVolume: number | null;
  currencies: number | null;
  customDomain?: string;
  application?: MerchantApplication;
};
