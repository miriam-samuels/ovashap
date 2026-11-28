import type { Currency } from "@/content/customers";

export type ProviderFloat = { key: Currency; name: string; sub: string; balance: number; alert: number; covers: string; out: string; refreshed: string };

export const PROVIDER_FLOATS: readonly ProviderFloat[] = [
  {
    "key": "NGN",
    "name": "Getripay",
    "sub": "Naira float · 0011 223 344",
    "balance": 184200000.0,
    "alert": 50000000.0,
    "covers": "About 2 days",
    "out": "₦96,400,000.00",
    "refreshed": "11:40 AM"
  },
  {
    "key": "ZAR",
    "name": "FNB",
    "sub": "Rand · 6289 4410 237",
    "balance": 2340000.0,
    "alert": 1000000.0,
    "covers": "About 1.5 days",
    "out": "R 1,820,000.00",
    "refreshed": "11:40 AM"
  },
  {
    "key": "USDT",
    "name": "Bybit",
    "sub": "USDT · main account",
    "balance": 96400,
    "alert": 20000.0,
    "covers": "About 4 days",
    "out": "18,250.00 USDT",
    "refreshed": "11:40 AM"
  }
] as ProviderFloat[];

export type ReconStatus = "Balanced" | "Needs explanation" | "Explained";
export type ReconDay = { id: string; date: string; cur: Currency; held: string; should: string; diff: string; status: ReconStatus };

export const RECON_DAYS: readonly ReconDay[] = [
  {
    "id": "04-ZAR",
    "date": "04-Nov-2026",
    "cur": "ZAR",
    "held": "R 2,340,000.00",
    "should": "R 2,340,000.00",
    "diff": "R 0.00",
    "status": "Balanced"
  },
  {
    "id": "04-NGN",
    "date": "04-Nov-2026",
    "cur": "NGN",
    "held": "₦184,200,000.00",
    "should": "₦184,200,000.00",
    "diff": "₦0.00",
    "status": "Balanced"
  },
  {
    "id": "04-USDT",
    "date": "04-Nov-2026",
    "cur": "USDT",
    "held": "96,400.00",
    "should": "96,400.00",
    "diff": "0.00",
    "status": "Balanced"
  },
  {
    "id": "03-ZAR",
    "date": "03-Nov-2026",
    "cur": "ZAR",
    "held": "R 2,118,400.00",
    "should": "R 2,119,650.00",
    "diff": "−R 1,250.00",
    "status": "Needs explanation"
  },
  {
    "id": "03-NGN",
    "date": "03-Nov-2026",
    "cur": "NGN",
    "held": "₦176,900,000.00",
    "should": "₦176,900,000.00",
    "diff": "₦0.00",
    "status": "Balanced"
  },
  {
    "id": "03-USDT",
    "date": "03-Nov-2026",
    "cur": "USDT",
    "held": "88,210.00",
    "should": "88,209.20",
    "diff": "+0.80",
    "status": "Explained"
  },
  {
    "id": "02-NGN",
    "date": "02-Nov-2026",
    "cur": "NGN",
    "held": "₦181,350,000.00",
    "should": "₦181,395,000.00",
    "diff": "−₦45,000.00",
    "status": "Needs explanation"
  },
  {
    "id": "02-ZAR",
    "date": "02-Nov-2026",
    "cur": "ZAR",
    "held": "R 2,250,000.00",
    "should": "R 2,250,000.00",
    "diff": "R 0.00",
    "status": "Balanced"
  },
  {
    "id": "01-ZAR",
    "date": "01-Nov-2026",
    "cur": "ZAR",
    "held": "R 2,402,300.00",
    "should": "R 2,397,300.00",
    "diff": "+R 5,000.00",
    "status": "Explained"
  }
] as ReconDay[];

export const DIFFERENCE_CAUSES = [
  "Bank charges not yet booked",
  "Provider movement without an Ovashap record",
  "Ovashap record without a provider movement",
  "Timing (settled after the close)",
  "Other (explain below)",
] as const;

export const PROVIDER_LABELS: Record<Currency, string> = { NGN: "Getripay · Naira", ZAR: "FNB · Rand", USDT: "Bybit · USDT" };
