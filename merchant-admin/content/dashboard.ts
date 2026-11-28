import type { ChartDay } from "@/components/dashboard/payout-volume";

export const PAYOUT_SERIES = [
  { key: "ngn", label: "NGN (Customers)", color: "bg-primary-base" },
  { key: "zar", label: "ZAR (Customers)", color: "bg-secondary-base" },
  { key: "zarMerchants", label: "ZAR (Merchants)", color: "bg-secondary-faint" },
] as const;

export const PAYOUT_BARS = [["ngn"], ["zar", "zarMerchants"]] as const;

export const PAYOUT_VOLUME: readonly ChartDay[] = [
  { day: "Wed", values: { ngn: 202, zar: 53, zarMerchants: 0 } },
  { day: "Thu", values: { ngn: 233, zar: 71, zarMerchants: 0 } },
  { day: "Fri", values: { ngn: 217, zar: 60, zarMerchants: 0 } },
  { day: "Sat", values: { ngn: 268, zar: 82, zarMerchants: 0 } },
  { day: "Sun", values: { ngn: 192, zar: 51, zarMerchants: 0 } },
  { day: "Mon", values: { ngn: 284, zar: 89, zarMerchants: 0 } },
  { day: "Tue", values: { ngn: 252, zar: 78, zarMerchants: 0 } },
];
