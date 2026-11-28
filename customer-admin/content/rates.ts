export type Rate = {
  id: string;
  pair: string;
  sub: string;
  unit: string;
  market: number;
  ours: number;
  source: string;
  updated: string;
  sym: string;
};

export const RATES: readonly Rate[] = [
  {
    "id": "ngn-zar",
    "pair": "Naira → Rand",
    "sub": "NGN to ZAR",
    "unit": "1 ZAR",
    "market": 84.2,
    "ours": 86.1,
    "source": "Bybit · FNB",
    "updated": "Today, 10:42 AM",
    "sym": "₦"
  },
  {
    "id": "zar-ngn",
    "pair": "Rand → Naira",
    "sub": "ZAR to NGN",
    "unit": "1 ZAR",
    "market": 83.9,
    "ours": 82,
    "source": "Bybit · FNB",
    "updated": "Today, 10:42 AM",
    "sym": "₦"
  },
  {
    "id": "ngn-usdt",
    "pair": "Naira → USDT",
    "sub": "NGN to USDT",
    "unit": "1 USDT",
    "market": 1575,
    "ours": 1610,
    "source": "Bybit",
    "updated": "Today, 10:42 AM",
    "sym": "₦"
  },
  {
    "id": "usdt-ngn",
    "pair": "USDT → Naira",
    "sub": "USDT to NGN",
    "unit": "1 USDT",
    "market": 1570,
    "ours": 1540,
    "source": "Bybit",
    "updated": "Today, 10:42 AM",
    "sym": "₦"
  },
  {
    "id": "zar-usdt",
    "pair": "Rand → USDT",
    "sub": "ZAR to USDT",
    "unit": "1 USDT",
    "market": 18.7,
    "ours": 19.1,
    "source": "Bybit",
    "updated": "Today, 10:42 AM",
    "sym": "R "
  },
  {
    "id": "usdt-zar",
    "pair": "USDT → Rand",
    "sub": "USDT to ZAR",
    "unit": "1 USDT",
    "market": 18.65,
    "ours": 18.3,
    "source": "Bybit",
    "updated": "Today, 10:42 AM",
    "sym": "R "
  }
];

export const formatRate = (rate: Rate, value: number) => `${rate.sym}${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} per ${rate.unit}`;

export const marginOf = (rate: Rate, value: number) => (Math.abs(value - rate.market) / rate.market) * 100;

export const beatsMarket = (rate: Rate, value: number) =>
  rate.id.startsWith("ngn-") || rate.id === "zar-usdt" ? value < rate.market : value > rate.market;

export const RATE_SECOND_APPROVAL_PCT = 5;

export type Fee = { id: string; name: string; sub: string; unit: "R" | "₦" | "USDT" | ""; flat: number; pct: number; min: number; max: number; state: "Live" | "Awaiting approval" };

export const FEES: readonly Fee[] = [
  {
    "id": "f1",
    "name": "Send to Rand recipient",
    "sub": "Payout · ZAR",
    "unit": "R",
    "flat": 15,
    "pct": 0.5,
    "min": 15,
    "max": 250,
    "state": "Live"
  },
  {
    "id": "f2",
    "name": "Send to Naira recipient",
    "sub": "Payout · NGN",
    "unit": "₦",
    "flat": 500,
    "pct": 0.5,
    "min": 500,
    "max": 10000.0,
    "state": "Live"
  },
  {
    "id": "f3",
    "name": "Withdraw Naira",
    "sub": "Withdrawal · NGN",
    "unit": "₦",
    "flat": 100,
    "pct": 0,
    "min": 100,
    "max": 100,
    "state": "Live"
  },
  {
    "id": "f4",
    "name": "Withdraw Rand",
    "sub": "Withdrawal · ZAR",
    "unit": "R",
    "flat": 10,
    "pct": 0,
    "min": 10,
    "max": 10,
    "state": "Awaiting approval"
  },
  {
    "id": "f5",
    "name": "Withdraw USDT",
    "sub": "Withdrawal · TRC20 / BEP20",
    "unit": "USDT",
    "flat": 1,
    "pct": 0,
    "min": 1,
    "max": 1,
    "state": "Live"
  },
  {
    "id": "f6",
    "name": "Convert",
    "sub": "Conversion · all pairs",
    "unit": "",
    "flat": 0,
    "pct": 0,
    "min": 0,
    "max": 0,
    "state": "Live"
  }
] as Fee[];

export const formatFee = (fee: Fee, value: number) =>
  fee.unit === ""
    ? "0"
    : fee.unit === "USDT"
      ? `${value.toFixed(2)} USDT`
      : fee.unit === "R"
        ? `R ${value.toFixed(2)}`
        : `₦${value.toLocaleString("en-US", { minimumFractionDigits: 2 })}`;

export const RATE_HISTORY: readonly [string, string, string, string, string, string][] = [
  ["Naira → Rand rate", "Rate", "₦86.10 → ₦86.30", "Kemi Oladipo", "Not needed (under 5%)", "Today, 10:51 AM"],
  ["Withdraw Rand fee", "Fee · awaiting approval", "R 10.00 → R 12.00", "Sipho Ndlovu", "Waiting", "Today, 9:30 AM"],
  ["Quote validity", "Setting", "60 s → 90 s", "Kemi Oladipo", "Not needed", "Yesterday, 4:12 PM"],
  ["USDT → Naira rate", "Rate", "₦1,480.00 → ₦1,540.00", "Ifeoma Nwosu", "Kemi Oladipo", "Nov 2, 11:05 AM"],
  ["Send to Naira recipient fee", "Fee", "₦400.00 → ₦500.00", "Sipho Ndlovu", "Kemi Oladipo", "Oct 30, 3:20 PM"],
];

export const QUOTE_VALIDITY_SECONDS = 90;

export type RatesTab = "rates" | "fees" | "history";
export const RATES_TABS: readonly { value: RatesTab; label: string }[] = [
  { value: "rates", label: "Rates" },
  { value: "fees", label: "Fees" },
  { value: "history", label: "Change history" },
];
