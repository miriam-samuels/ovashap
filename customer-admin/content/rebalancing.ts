import type { StatusTone } from "@/components/ui/status";
import type { TimelineStep } from "@/components/ui/detail-parts";

export type RebalanceStatus = "In progress" | "Awaiting approval" | "Completed" | "Failed" | "Cancelled";

export const REBALANCE_TONES: Record<RebalanceStatus, StatusTone> = {
  "In progress": "info",
  "Awaiting approval": "warning",
  Completed: "success",
  Failed: "error",
  Cancelled: "neutral",
};

export type Rebalance = {
  id: string;
  by: string;
  when: string;
  route: string;
  sent: string;
  step: string;
  status: RebalanceStatus;
  steps: TimelineStep[];
  summary: [string, string][];
  people: [string, string][];
};

export const REBALANCES: readonly Rebalance[] = [
  {
    "id": "RB2611040003",
    "by": "Kemi Oladipo",
    "when": "Today, 11:50 AM",
    "route": "Getripay ₦ → Bybit → FNB R",
    "sent": "₦85,000,000.00",
    "step": "2 of 3",
    "status": "In progress",
    "steps": [
      {
        "title": "1. Sent ₦85,000,000.00 from Getripay to Bybit",
        "meta": "Done · 11:58 AM · ref GTR-77120934 · Kemi Oladipo",
        "state": "done"
      },
      {
        "title": "2. Bought 53,812.40 USDT on Bybit",
        "meta": "Done · 12:20 PM · ₦1,579.56 per USDT · ref BYB-OD-551207",
        "state": "done"
      },
      {
        "title": "3. Sell about 53,812.40 USDT and pay out to FNB",
        "meta": "Waiting for you · expected about R 1,001,000.00",
        "state": "current"
      }
    ],
    "summary": [
      [
        "From",
        "Getripay · Naira"
      ],
      [
        "To",
        "FNB · Rand"
      ],
      [
        "Sent",
        "₦85,000,000.00"
      ],
      [
        "Expected",
        "About R 1,001,000.00"
      ],
      [
        "Effective rate",
        "—"
      ],
      [
        "Provider fees",
        "₦85,000.00 + 1.00 USDT"
      ]
    ],
    "people": [
      [
        "Requested",
        "Kemi Oladipo · 11:50 AM"
      ],
      [
        "Approved",
        "Sipho Ndlovu · 11:55 AM"
      ],
      [
        "Reason",
        "FNB below alert level"
      ]
    ]
  },
  {
    "id": "RB2611040002",
    "by": "Sipho Ndlovu",
    "when": "Today, 9:15 AM",
    "route": "Bybit USDT → FNB R",
    "sent": "20,000.00 USDT",
    "step": "Waiting",
    "status": "Awaiting approval",
    "steps": [
      {
        "title": "1. Sell 20,000.00 USDT on Bybit and pay out to FNB",
        "meta": "Waiting for a second approval",
        "state": "todo"
      }
    ],
    "summary": [
      [
        "From",
        "Bybit · USDT"
      ],
      [
        "To",
        "FNB · Rand"
      ],
      [
        "Sent",
        "20,000.00 USDT"
      ],
      [
        "Expected",
        "About R 372,400.00"
      ]
    ],
    "people": [
      [
        "Requested",
        "Sipho Ndlovu · 9:15 AM"
      ],
      [
        "Approved",
        "Waiting"
      ],
      [
        "Reason",
        "Weekend Rand float"
      ]
    ]
  },
  {
    "id": "RB2611030004",
    "by": "Ifeoma Nwosu",
    "when": "Nov 3, 2:00 PM",
    "route": "FNB R → Bybit → Getripay ₦",
    "sent": "R 1,500,000.00",
    "step": "3 of 3",
    "status": "Completed",
    "steps": [
      {
        "title": "1. Sent R 1,500,000.00 from FNB to Bybit",
        "meta": "Done · 2:20 PM",
        "state": "done"
      },
      {
        "title": "2. Bought 80,430.00 USDT on Bybit",
        "meta": "Done · 3:05 PM",
        "state": "done"
      },
      {
        "title": "3. Sold for ₦126,700,000.00 and paid out to Getripay",
        "meta": "Done · 4:40 PM",
        "state": "done"
      }
    ],
    "summary": [
      [
        "From",
        "FNB · Rand"
      ],
      [
        "To",
        "Getripay · Naira"
      ],
      [
        "Sent",
        "R 1,500,000.00"
      ],
      [
        "Received",
        "₦126,700,000.00"
      ]
    ],
    "people": [
      [
        "Requested",
        "Ifeoma Nwosu · 2:00 PM"
      ],
      [
        "Approved",
        "Kemi Oladipo · 2:10 PM"
      ],
      [
        "Reason",
        "Naira float low before month-end"
      ]
    ]
  },
  {
    "id": "RB2611010001",
    "by": "Kemi Oladipo",
    "when": "Nov 1, 10:40 AM",
    "route": "Getripay ₦ → Bybit USDT",
    "sent": "₦40,000,000.00",
    "step": "2 of 2",
    "status": "Completed",
    "steps": [
      {
        "title": "1. Sent ₦40,000,000.00 from Getripay to Bybit",
        "meta": "Done · 10:55 AM",
        "state": "done"
      },
      {
        "title": "2. Bought 25,410.00 USDT on Bybit",
        "meta": "Done · 11:20 AM",
        "state": "done"
      }
    ],
    "summary": [
      [
        "From",
        "Getripay · Naira"
      ],
      [
        "To",
        "Bybit · USDT"
      ],
      [
        "Sent",
        "₦40,000,000.00"
      ],
      [
        "Received",
        "25,410.00 USDT"
      ]
    ],
    "people": [
      [
        "Requested",
        "Kemi Oladipo · 10:40 AM"
      ],
      [
        "Approved",
        "Sipho Ndlovu · 10:44 AM"
      ],
      [
        "Reason",
        "USDT withdrawals rising"
      ]
    ]
  }
] as Rebalance[];

export const rebalanceById = (id: string) => REBALANCES.find((rebalance) => rebalance.id === id);

export const BYBIT_NGN_PER_USDT = 1579.56;
export const NGN_PER_ZAR = 84.9;
