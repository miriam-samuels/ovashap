import type { Currency } from "@/content/customers";

export type AutopayState = "on" | "off" | "pending" | "paused";

export const AUTOPAY_STATE_LABELS: Record<AutopayState, string> = {
  on: "Automatic",
  off: "Sending manually",
  pending: "Waiting for approval",
  paused: "Paused by the system",
};

export type Rail = { key: Currency; title: string; via: string; stats: [string, string][] };

export const RAILS: readonly Rail[] = [
  {
    "key": "NGN",
    "title": "Naira payouts & withdrawals",
    "via": "via Getripay",
    "stats": [
      [
        "Sent automatically today",
        "214 · ₦96,400,000.00"
      ],
      [
        "Average time to provider",
        "8 seconds"
      ],
      [
        "Provider status",
        "Up"
      ]
    ]
  },
  {
    "key": "ZAR",
    "title": "Rand payouts & withdrawals",
    "via": "via FNB",
    "stats": [
      [
        "Sent automatically today",
        "131 · R 1,820,000.00"
      ],
      [
        "Same-day cut-off",
        "3:30 PM SAST (Mon–Fri)"
      ],
      [
        "Provider status",
        "Up"
      ]
    ]
  },
  {
    "key": "USDT",
    "title": "USDT withdrawals",
    "via": "via Bybit",
    "stats": [
      [
        "Sent automatically today",
        "37 · 18,250.00 USDT"
      ],
      [
        "Networks",
        "TRC20, BEP20"
      ],
      [
        "Provider status",
        "Up"
      ]
    ]
  }
] as Rail[];

export const RAIL_NAMES: Record<Currency, { currency: string; provider: string }> = {
  NGN: { currency: "Naira", provider: "Getripay" },
  ZAR: { currency: "Rand", provider: "FNB" },
  USDT: { currency: "USDT", provider: "Bybit" },
};

export const AUTOPAY_OFF_REASONS = [
  "Provider API errors — sending manually",
  "Provider maintenance window",
  "Suspected fraud on this rail",
  "Other (explain below)",
] as const;

export type ManualPayout = {
  id: string;
  to: string;
  bank: string;
  ref: string;
  customer: string;
  customerId: string;
  amount: string;
  cur: Currency;
  approved: string;
  account: string;
  branch: string;
  approvedBy: string;
};

export const MANUAL_PAYOUTS: readonly ManualPayout[] = [
  {
    "id": "TX2611041102",
    "to": "THABO MOLEFE",
    "bank": "FNB",
    "ref": "#TX2611041102 · Samson Adeyemi",
    "customer": "Samson Adeyemi",
    "customerId": "CU-100482",
    "amount": "R 22,500.00",
    "cur": "ZAR",
    "approved": "11:06 AM",
    "account": "6289 5531 102",
    "branch": "250655",
    "approvedBy": "Ifeoma Nwosu · 11:06 AM"
  },
  {
    "id": "TX2611041110",
    "to": "AYANDA KHUMALO",
    "bank": "Capitec",
    "ref": "#TX2611041110 · Lerato Mokoena",
    "customer": "Lerato Mokoena",
    "customerId": "CU-100517",
    "amount": "R 8,200.00",
    "cur": "ZAR",
    "approved": "11:10 AM",
    "account": "1452 778 201",
    "branch": "470010",
    "approvedBy": "Ifeoma Nwosu · 11:10 AM"
  },
  {
    "id": "WD2611041114",
    "to": "NOMSA DUBE",
    "bank": "Absa",
    "ref": "#WD2611041114 · Withdrawal · Peter Dlamini",
    "customer": "Peter Dlamini",
    "customerId": "CU-100377",
    "amount": "R 15,000.00",
    "cur": "ZAR",
    "approved": "11:14 AM",
    "account": "4071 220 9981",
    "branch": "632005",
    "approvedBy": "Kemi Oladipo · 11:14 AM"
  },
  {
    "id": "TX2611041121",
    "to": "SIPHO MAHLANGU",
    "bank": "Nedbank",
    "ref": "#TX2611041121 · Aisha Bello",
    "customer": "Aisha Bello",
    "customerId": "CU-100640",
    "amount": "R 30,600.00",
    "cur": "ZAR",
    "approved": "11:21 AM",
    "account": "1198 440 512",
    "branch": "198765",
    "approvedBy": "Ifeoma Nwosu · 11:21 AM"
  }
] as ManualPayout[];
