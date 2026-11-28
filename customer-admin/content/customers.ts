import type { StatusTone } from "@/components/ui/status";

export type Currency = "NGN" | "ZAR" | "USDT";
export type KycState = "Verified" | "Under review" | "Rejected" | "Frozen";

export type Customer = {
  id: string;
  name: string;
  initials: string;
  phone: string;
  email: string;
  country: string;
  kyc: KycState;
  joined: string;
  lastActive: string;
  balances: { cur: Currency; total: number; hold: number }[];
  dob: string;
  address: string;
  idLabel: string;
  idMasked: string;
  idFull: string;
  device: string;
  lastSignIn: string;
};

export const CUSTOMERS: readonly Customer[] = [
  {
    "id": "CU-100482",
    "name": "Samson Adeyemi",
    "initials": "SA",
    "phone": "+234 803 500 4417",
    "email": "samson.adeyemi@gmail.com",
    "country": "Nigeria",
    "kyc": "Verified",
    "joined": "12-Mar-2026",
    "lastActive": "Today, 9:12 AM",
    "balances": [
      {
        "cur": "NGN",
        "total": 1240500,
        "hold": 50000.0
      },
      {
        "cur": "ZAR",
        "total": 3250,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 120.5,
        "hold": 0
      }
    ],
    "dob": "14-Jun-1991",
    "address": "12 Admiralty Way, Lekki Phase 1, Lagos",
    "idLabel": "NIN",
    "idMasked": "•••• ••• 8821",
    "idFull": "2214 553 8821",
    "device": "iPhone 14 · iOS 19.1",
    "lastSignIn": "04-Nov-2026, 9:12 AM · Lagos"
  },
  {
    "id": "CU-100517",
    "name": "Lerato Mokoena",
    "initials": "LM",
    "phone": "+27 82 537 3390",
    "email": "lerato.mokoena@yahoo.com",
    "country": "South Africa",
    "kyc": "Verified",
    "joined": "20-Mar-2026",
    "lastActive": "Today, 8:40 AM",
    "balances": [
      {
        "cur": "ZAR",
        "total": 48200,
        "hold": 0
      },
      {
        "cur": "NGN",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 15,
        "hold": 0
      }
    ],
    "dob": "02-Feb-1994",
    "address": "8 Vilakazi Street, Soweto, Johannesburg",
    "idLabel": "SA ID",
    "idMasked": "•••••••• 0083",
    "idFull": "940202 5341 083",
    "device": "Samsung S24 · Android 16",
    "lastSignIn": "04-Nov-2026, 8:40 AM · Johannesburg"
  },
  {
    "id": "CU-100601",
    "name": "Thandi Nkosi",
    "initials": "TN",
    "phone": "+27 71 574 0912",
    "email": "thandi.nkosi@outlook.com",
    "country": "South Africa",
    "kyc": "Under review",
    "joined": "03-Nov-2026",
    "lastActive": "Yesterday, 6:15 PM",
    "balances": [
      {
        "cur": "ZAR",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "NGN",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 0,
        "hold": 0
      }
    ],
    "dob": "19-Sep-1996",
    "address": "22 Long Street, Cape Town",
    "idLabel": "SA ID",
    "idMasked": "•••••••• 0083",
    "idFull": "960919 0412 083",
    "device": "iPhone 13 · iOS 19.0",
    "lastSignIn": "03-Nov-2026, 6:15 PM · Cape Town"
  },
  {
    "id": "CU-100533",
    "name": "Ngozi Okeke",
    "initials": "NO",
    "phone": "+234 816 611 2201",
    "email": "ngozi.okeke@gmail.com",
    "country": "Nigeria",
    "kyc": "Verified",
    "joined": "02-Apr-2026",
    "lastActive": "Nov 3, 4:02 PM",
    "balances": [
      {
        "cur": "NGN",
        "total": 8420000.0,
        "hold": 0
      },
      {
        "cur": "ZAR",
        "total": 12500,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 0,
        "hold": 0
      }
    ],
    "dob": "27-Nov-1985",
    "address": "4 Awolowo Road, Ikoyi, Lagos",
    "idLabel": "NIN",
    "idMasked": "•••• ••• 4410",
    "idFull": "3391 207 4410",
    "device": "iPhone 15 · iOS 19.1",
    "lastSignIn": "03-Nov-2026, 4:02 PM · Lagos"
  },
  {
    "id": "CU-100560",
    "name": "Musa Ibrahim",
    "initials": "MI",
    "phone": "+234 902 648 7718",
    "email": "musa.ibrahim@yahoo.com",
    "country": "Nigeria",
    "kyc": "Frozen",
    "joined": "18-Apr-2026",
    "lastActive": "Nov 2, 11:30 AM",
    "balances": [
      {
        "cur": "NGN",
        "total": 310000.0,
        "hold": 0
      },
      {
        "cur": "ZAR",
        "total": 9200,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 0,
        "hold": 0
      }
    ],
    "dob": "05-May-1989",
    "address": "17 Ahmadu Bello Way, Kaduna",
    "idLabel": "NIN",
    "idMasked": "•••• ••• 6607",
    "idFull": "1180 553 6607",
    "device": "Tecno Camon 30 · Android 15",
    "lastSignIn": "02-Nov-2026, 11:30 AM · Accra"
  },
  {
    "id": "CU-100612",
    "name": "Chinedu Obi",
    "initials": "CO",
    "phone": "+234 805 685 6640",
    "email": "chinedu.obi@outlook.com",
    "country": "Nigeria",
    "kyc": "Rejected",
    "joined": "01-Nov-2026",
    "lastActive": "Nov 1, 2:10 PM",
    "balances": [
      {
        "cur": "NGN",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "ZAR",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 0,
        "hold": 0
      }
    ],
    "dob": "11-Jan-2000",
    "address": "3 Ogui Road, Enugu",
    "idLabel": "NIN",
    "idMasked": "•••• ••• 1209",
    "idFull": "5520 118 1209",
    "device": "iPhone 11 · iOS 18.6",
    "lastSignIn": "01-Nov-2026, 2:10 PM · Enugu"
  },
  {
    "id": "CU-100640",
    "name": "Aisha Bello",
    "initials": "AB",
    "phone": "+234 701 722 1185",
    "email": "aisha.bello@gmail.com",
    "country": "Nigeria",
    "kyc": "Verified",
    "joined": "28-Oct-2026",
    "lastActive": "Oct 30, 7:45 PM",
    "balances": [
      {
        "cur": "NGN",
        "total": 2150000.0,
        "hold": 0
      },
      {
        "cur": "ZAR",
        "total": 0,
        "hold": 0
      },
      {
        "cur": "USDT",
        "total": 40,
        "hold": 0
      }
    ],
    "dob": "23-Mar-1993",
    "address": "9 Wuse 2, Abuja",
    "idLabel": "NIN",
    "idMasked": "•••• ••• 7734",
    "idFull": "2290 641 7734",
    "device": "Pixel 9 · Android 16",
    "lastSignIn": "30-Oct-2026, 7:45 PM · Abuja"
  }
] as Customer[];

export const customerById = (id: string) => CUSTOMERS.find((customer) => customer.id === id);

export const KYC_TONES: Record<KycState, StatusTone> = {
  Verified: "success",
  "Under review": "warning",
  Rejected: "error",
  Frozen: "error",
};

export const CURRENCY_NAMES: Record<Currency, string> = { NGN: "Naira", ZAR: "Rand", USDT: "USDT" };

export function formatMoney(value: number, cur: Currency, signed = false) {
  const digits = Math.abs(value).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const sign = signed ? (value < 0 ? "−" : "+") : value < 0 ? "−" : "";
  if (cur === "NGN") return `${sign}₦${digits}`;
  if (cur === "ZAR") return `${sign}R ${digits}`;
  return `${sign}${digits} USDT`;
}

export const maskPhone = (phone: string) => phone.replace(/(\+\d+ \d{3}) \d{3} (\d{4})/, "$1 *** $2");
export const maskEmail = (email: string) =>
  email.replace(/^(.)(.*)(@.*)$/, (_, first: string, middle: string, domain: string) => first + "•".repeat(Math.min(6, middle.length)) + domain);

export const CUSTOMER_KPIS = [
  { label: "Total customers", value: "2,418", dot: "total" },
  { label: "Verified", value: "2,301", dot: "success" },
  { label: "Pending KYC", value: "37", dot: "pending" },
] as const;

export type CustomerTab = "overview" | "transactions" | "recipients" | "kyc" | "activity";

export const CUSTOMER_TABS: readonly { value: CustomerTab; label: string; count?: number }[] = [
  { value: "overview", label: "Overview" },
  { value: "transactions", label: "Transactions", count: 48 },
  { value: "recipients", label: "Recipients", count: 5 },
  { value: "kyc", label: "KYC verification" },
  { value: "activity", label: "Notes & activity", count: 12 },
];

export const RECIPIENTS = [
  { name: "Thabo Molefe", country: "South Africa · ZAR", bank: "FNB", account: "6289 *** 1102", payouts: 14, added: "12-Mar-2026" },
  { name: "Lerato Mokoena", country: "South Africa · ZAR", bank: "Absa", account: "4071 *** 5530", payouts: 9, added: "02-Apr-2026" },
  { name: "Kemi Adeyemi", country: "Nigeria · NGN", bank: "GTBank", account: "0123 *** 789", payouts: 3, added: "15-May-2026" },
  { name: "Own wallet", country: "USDT", bank: "TRC20", account: "TXa9…3kPq", payouts: 2, added: "01-Jul-2026" },
  { name: "Sipho Ndlovu", country: "South Africa · ZAR", bank: "Capitec", account: "1520 *** 0448", payouts: 1, added: "29-Oct-2026" },
] as const;

export const REVEAL_REASONS = [
  "Customer called support — confirming identity",
  "Investigating a payout or deposit",
  "Regulator or law-enforcement request",
  "Other (explain in the note)",
] as const;

export const FREEZE_REASONS = [
  "Suspected account takeover",
  "Recall or chargeback from a bank",
  "Customer asked us to freeze it",
  "Regulator or law-enforcement request",
  "Other (explain in the note)",
] as const;

export const UNFREEZE_REASONS = [
  "Investigation closed, no issue found",
  "Customer verified on a call",
  "Recall or chargeback settled",
  "Other (explain in the note)",
] as const;

export const ADJUST_TYPES = [
  { value: "credit", label: "Add money (credit)" },
  { value: "debit", label: "Remove money (debit)" },
] as const;

export const CUSTOMER_ACTIVITY = [
  { who: "Chidi Eze", role: "Support", what: "Revealed phone number", detail: "Customer called support — confirming identity", when: "Today, 9:20 AM" },
  { who: "Ifeoma Nwosu", role: "Operations", what: "Approved payout #GP2611020430", detail: "Above review amount", when: "Yesterday, 4:52 PM" },
  { who: "Kemi Oladipo", role: "Super Admin", what: "Changed daily send limit", detail: "₦3,000,000.00 → ₦5,000,000.00", when: "28-Oct-2026, 11:05 AM" },
] as const;
