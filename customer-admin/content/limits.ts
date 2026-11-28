import type { Currency } from "@/content/customers";

export const LIMIT_CURRENCIES: readonly Currency[] = ["NGN", "ZAR", "USDT"];

export type Limit = { id: "min" | "max" | "daily" | "monthly"; name: string; sub: string; values: Record<Currency, number> };

export const LIMITS: readonly Limit[] = [
  {
    "id": "min",
    "name": "Minimum per transaction",
    "sub": "Payouts, withdrawals, conversions",
    "values": {
      "NGN": 5000.0,
      "ZAR": 50,
      "USDT": 5
    }
  },
  {
    "id": "max",
    "name": "Maximum per transaction",
    "sub": "Payouts, withdrawals, conversions",
    "values": {
      "NGN": 5000000.0,
      "ZAR": 50000.0,
      "USDT": 3000.0
    }
  },
  {
    "id": "daily",
    "name": "Daily send total",
    "sub": "Resets at midnight local time",
    "values": {
      "NGN": 10000000.0,
      "ZAR": 100000.0,
      "USDT": 6000.0
    }
  },
  {
    "id": "monthly",
    "name": "Monthly send total",
    "sub": "Calendar month",
    "values": {
      "NGN": 100000000.0,
      "ZAR": 1000000.0,
      "USDT": 60000.0
    }
  }
] as Limit[];

export type Threshold = {
  id: string;
  title: string;
  sub: string;
  value: string;
  amounts?: Record<Currency, number>;
  toggle?: boolean;
  on: boolean;
};

export const THRESHOLDS: readonly Threshold[] = [
  {
    "id": "review",
    "title": "Payouts above this amount need approval",
    "sub": "Lands in Approvals",
    "value": "",
    "amounts": {
      "NGN": 2000000.0,
      "ZAR": 20000.0,
      "USDT": 1000.0
    },
    "on": true
  },
  {
    "id": "first",
    "title": "First payout to a new recipient needs approval",
    "sub": "Any amount",
    "value": "On for all currencies",
    "toggle": true,
    "on": true
  },
  {
    "id": "mismatch",
    "title": "Name-mismatch deposits above this amount need review",
    "sub": "FR-13 · lands in Deposits review",
    "value": "",
    "amounts": {
      "NGN": 500000.0,
      "ZAR": 5000.0,
      "USDT": 300
    },
    "on": true
  },
  {
    "id": "second",
    "title": "Second approval for admin actions above",
    "sub": "Balance adjustments, credits, returns",
    "value": "",
    "amounts": {
      "NGN": 1000000.0,
      "ZAR": 10000.0,
      "USDT": 600
    },
    "on": true
  },
  {
    "id": "hold",
    "title": "Hold payouts when provider balance is low",
    "sub": "Below Provider balances alert level",
    "value": "Off — payouts queue instead",
    "toggle": true,
    "on": false
  }
] as Threshold[];

export type Override = { id: string; customer: string; customerId: string; limit: string; def: string; value: string; ends: string };

export const OVERRIDES: readonly Override[] = [
  {
    "id": "o1",
    "customer": "Okeke Ventures (Ngozi Okeke)",
    "customerId": "CU-100533",
    "limit": "Daily send total · Naira",
    "def": "₦10,000,000.00",
    "value": "₦40,000,000.00",
    "ends": "31-Dec-2026"
  },
  {
    "id": "o2",
    "customer": "Lerato Mokoena",
    "customerId": "CU-100517",
    "limit": "Max per transaction · Rand",
    "def": "R 50,000.00",
    "value": "R 150,000.00",
    "ends": "No end date"
  },
  {
    "id": "o3",
    "customer": "Musa Ibrahim",
    "customerId": "CU-100560",
    "limit": "Daily send total · Naira",
    "def": "₦10,000,000.00",
    "value": "₦500,000.00",
    "ends": "No end date"
  }
];

export const OVERRIDE_LIMITS = [
  "Daily send total · Naira (default ₦10,000,000.00)",
  "Max per transaction · Rand (default R 50,000.00)",
  "Monthly send total · USDT (default 60,000.00 USDT)",
] as const;

export type LimitsTab = "limits" | "thresholds" | "overrides";
