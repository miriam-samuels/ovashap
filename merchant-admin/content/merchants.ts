import type { ChartSeries } from "@/components/dashboard/payout-volume";
import type { FilterDef } from "@/types/filters";
import type { Coin } from "@/types/dashboard";
import type { Merchant } from "@/types/merchant";

export const WITHDRAWAL_SERIES: readonly ChartSeries[] = [
  { key: "ngn", label: "NGN", color: "bg-primary-base" },
  { key: "zar", label: "ZAR", color: "bg-secondary-base" },
];

export const WITHDRAWAL_BARS = [["ngn"], ["zar"]] as const;

export const OVERVIEW_FILTERS: readonly FilterDef[] = [
  {
    key: "currency",
    label: "Currency",
    options: [
      { value: "all", label: "All currencies", short: "All" },
      { value: "NGN", label: "NGN" },
      { value: "ZAR", label: "ZAR" },
    ],
  },
  {
    key: "coin",
    label: "Coin",
    options: [
      { value: "all", label: "All coins", short: "All" },
      { value: "USDT", label: "USDT" },
      { value: "BTC", label: "BTC" },
      { value: "ETH", label: "ETH" },
      { value: "USDC", label: "USDC" },
    ],
  },
  {
    key: "merchant",
    label: "Merchant",
    options: [
      { value: "all", label: "All merchants", short: "All" },
      { value: "ade-exchange", label: "Ade Exchange" },
      { value: "kobo-swap", label: "Kobo Swap" },
      { value: "rand-crypto", label: "Rand Crypto" },
      { value: "naira-bridge", label: "Naira Bridge" },
      { value: "swift-coins", label: "Swift Coins" },
      { value: "eko-exchange", label: "Eko Exchange" },
    ],
  },
];

export const DIRECTORY_FILTERS: readonly FilterDef[] = [
  {
    key: "country",
    label: "Country",
    chipPrefix: "Country",
    options: [
      { value: "all", label: "All" },
      { value: "Nigeria", label: "Nigeria" },
      { value: "South Africa", label: "South Africa" },
    ],
  },
  {
    key: "currency",
    label: "Currency",
    chipPrefix: "Currency",
    options: [
      { value: "all", label: "All" },
      { value: "NGN", label: "NGN" },
      { value: "ZAR", label: "ZAR" },
    ],
  },
  {
    key: "date",
    label: "Date",
    options: [
      { value: "30d", label: "Last 30 days" },
      { value: "7d", label: "Last 7 days" },
      { value: "90d", label: "Last 90 days" },
      { value: "year", label: "This year" },
    ],
  },
];

const DOMAIN_OVERRIDES: Record<string, string> = {
  "ade-exchange": "ade",
  "bolt-exchange": "boltx",
  "adeefa-exchange": "adeefa",
};

function merchant(
  id: string,
  name: string,
  initials: string,
  contact: string,
  country: Merchant["country"],
  status: Merchant["status"],
  timeline: string,
  customers: number | null = null,
  customerVolume: number | null = null,
  currencies: number | null = null,
  logo?: string,
): Merchant {
  return {
    id,
    name,
    initials,
    logo,
    domain: `${DOMAIN_OVERRIDES[id] ?? id.replace(/-/g, "")}.ovashap.app`,
    contact,
    country,
    status,
    timeline,
    customers,
    customerVolume,
    currencies,
  };
}

export const MERCHANTS: readonly Merchant[] = [
  merchant("ade-exchange", "Ade Exchange", "AE", "Adebayo Ade", "Nigeria", "Active", "Approved 2 Oct", 248, 412600, 5),
  merchant("kobo-swap", "Kobo Swap", "KS", "Ngozi Okeke", "Nigeria", "Active", "Approved 14 Sep", 180, 298100, 2),
  merchant("rand-crypto", "Rand Crypto", "RC", "Pieter Botha", "South Africa", "Active", "Approved 20 Sep", 96, 224300, 5),
  merchant("naija-coins", "Naija Coins", "NC", "Emeka Obi", "Nigeria", "Pending", "Applied today"),
  merchant("cape-exchange", "Cape Exchange", "CE", "Lerato Mokoena", "South Africa", "Pending", "Applied 10 Nov"),
  merchant("zuri-pay", "Zuri Pay", "ZP", "Kemi Adeyemi", "Nigeria", "Suspended", "Approved 1 Aug", 54, 0, 5),
  merchant("bolt-exchange", "Bolt Exchange", "BE", "Tobi Lawal", "Nigeria", "Rejected", "Applied 3 Nov"),
  merchant("owerri-crypto", "Owerri Crypto", "OC", "Chika Nwosu", "Nigeria", "Pending", "Applied 8 Nov"),
  merchant("adeefa-exchange", "Adeefa Exchange", "AX", "Funmi Adeefa", "Nigeria", "Active", "Approved 28 Sep", 160, 189400, 3, "/merchants/adeefa.svg"),
  merchant("naira-bridge", "Naira Bridge", "NB", "Chinedu Eze", "Nigeria", "Active", "Approved 5 Sep", 142, 186000, 3),
  merchant("swift-coins", "Swift Coins", "SC", "Seun Bakare", "Nigeria", "Active", "Approved 28 Aug", 120, 142200, 4),
  merchant("eko-exchange", "Eko Exchange", "EX", "Bola Ogun", "Nigeria", "Active", "Approved 22 Aug", 101, 121400, 3),
  merchant("joburg-bits", "Joburg Bits", "JB", "Thandi Nkosi", "South Africa", "Active", "Approved 18 Aug", 77, 96300, 2),
  merchant("abuja-bitdesk", "Abuja Bitdesk", "AB", "Musa Bello", "Nigeria", "Active", "Approved 12 Aug", 64, 74100, 3),
  merchant("ph-crypto-hub", "PH Crypto Hub", "PH", "Tari Briggs", "Nigeria", "Active", "Approved 9 Aug", 51, 58200, 2),
  merchant("durban-xchange", "Durban Xchange", "DX", "Sipho Mthembu", "South Africa", "Active", "Approved 2 Aug", 38, 41000, 2),
  merchant("lagos-ledger", "Lagos Ledger", "LL", "Kunle Martins", "Nigeria", "Active", "Approved 30 Jul", 33, 35800, 2),
  merchant("kasi-crypto", "Kasi Crypto", "KC", "Lindiwe Dube", "South Africa", "Active", "Approved 25 Jul", 29, 28400, 2),
  merchant("ibadan-swap", "Ibadan Swap", "IS", "Wale Akin", "Nigeria", "Active", "Approved 20 Jul", 24, 21900, 2),
  merchant("pretoria-pay", "Pretoria Pay", "PP", "Johan Pretorius", "South Africa", "Active", "Approved 15 Jul", 19, 17300, 1),
  merchant("enugu-exchange", "Enugu Exchange", "EE", "Ada Nwosu", "Nigeria", "Active", "Approved 10 Jul", 15, 12600, 2),
  merchant("quick-naira", "Quick Naira", "QN", "Ifeoma Uche", "Nigeria", "Rejected", "Applied 1 Nov"),
];

export const APPROVAL_COINS: readonly { coin: Coin; networks: string }[] = [
  { coin: "USDT", networks: "Tron, Solana, BNB Chain, Ethereum" },
  { coin: "USDC", networks: "Solana, BNB Chain, Ethereum" },
  { coin: "BTC", networks: "Bitcoin" },
  { coin: "ETH", networks: "Ethereum" },
];
