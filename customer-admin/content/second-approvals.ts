export type RequestStatus = "Waiting" | "Approved" | "Rejected" | "Expired" | "Withdrawn";

export type SecondApproval = {
  id: string;
  kind: string;
  title: string;
  sub: string;
  by: string;
  byRole: string;
  when: string;
  expires: string;
  before: string;
  after: string;
  context: string;
  fields: [string, string][];
  status: RequestStatus;
  decidedBy?: string;
};

export const SECOND_APPROVALS: readonly SecondApproval[] = [
  {
    "id": "AP2611040003",
    "kind": "Autopay · Rand off",
    "title": "Autopay · Rand payouts & withdrawals",
    "sub": "On → Off · FNB API errors",
    "by": "Kemi Oladipo",
    "byRole": "Super Admin",
    "when": "3 min ago",
    "expires": "24 h left",
    "before": "On · automatic",
    "after": "Off · manual sending",
    "context": "Affects every approved Rand payout and withdrawal until autopay is turned back on (also needs approval).",
    "fields": [
      [
        "Requested by",
        "Kemi Oladipo · Super Admin"
      ],
      [
        "When",
        "04-Nov-2026, 10:05 AM"
      ],
      [
        "Reason",
        "FNB API errors — sending manually · FNB support ticket 55120 open."
      ],
      [
        "Waiting now",
        "6 approved Rand payouts · R 84,300.00"
      ]
    ],
    "status": "Waiting"
  },
  {
    "id": "AJ2611040007",
    "kind": "Balance adjustment · ₦25,000.00 credit",
    "title": "Balance adjustment",
    "sub": "#AJ2611040007 · Samson Adeyemi",
    "by": "Ifeoma Nwosu",
    "byRole": "Operations",
    "when": "12 min ago",
    "expires": "23 h left",
    "before": "₦1,240,500.00",
    "after": "₦1,265,500.00",
    "context": "Samson Adeyemi · Naira balance · +₦25,000.00 credit",
    "fields": [
      [
        "Requested by",
        "Ifeoma Nwosu · Operations"
      ],
      [
        "When",
        "04-Nov-2026, 11:28 AM"
      ],
      [
        "Reason shown to customer",
        "Fee refund for failed payout #TX2611011200"
      ],
      [
        "Internal note",
        "Provider charged twice; Getripay ticket 88213"
      ]
    ],
    "status": "Waiting"
  },
  {
    "id": "RC2611040011",
    "kind": "Rate change · Naira → Rand",
    "title": "Rate change · Naira → Rand",
    "sub": "₦86.10 → ₦91.00 (+5.7%)",
    "by": "Ifeoma Nwosu",
    "byRole": "Operations",
    "when": "25 min ago",
    "expires": "23 h left",
    "before": "1 ZAR = ₦86.10",
    "after": "1 ZAR = ₦91.00",
    "context": "+5.7% vs current rate · market now 1 ZAR = ₦84.20 · margin 8.08%",
    "fields": [
      [
        "Requested by",
        "Ifeoma Nwosu · Operations"
      ],
      [
        "When",
        "04-Nov-2026, 11:15 AM"
      ],
      [
        "Reason",
        "Naira weakening fast; protecting against overnight moves."
      ],
      [
        "Customers affected",
        "New quotes only · about 120 a day"
      ]
    ],
    "status": "Waiting"
  },
  {
    "id": "LO2611040004",
    "kind": "Limit override · ₦20,000,000.00 daily",
    "title": "Limit override",
    "sub": "Samson Adeyemi",
    "by": "Kemi Oladipo",
    "byRole": "Super Admin",
    "when": "40 min ago",
    "expires": "23 h left",
    "before": "₦10,000,000.00",
    "after": "₦20,000,000.00",
    "context": "Samson Adeyemi · daily send total · Naira · ends 31-Jan-2027",
    "fields": [
      [
        "Requested by",
        "Kemi Oladipo"
      ],
      [
        "When",
        "04-Nov-2026, 11:00 AM"
      ],
      [
        "Reason",
        "Paying school fees for 3 children in Cape Town in January."
      ]
    ],
    "status": "Waiting"
  },
  {
    "id": "FC2611040002",
    "kind": "Fee change · Withdraw Rand",
    "title": "Fee change · Withdraw Rand",
    "sub": "R 10.00 → R 12.00",
    "by": "Sipho Ndlovu",
    "byRole": "Finance",
    "when": "2 h ago",
    "expires": "22 h left",
    "before": "R 10.00 flat",
    "after": "R 12.00 flat",
    "context": "Withdraw Rand · applies to new withdrawals",
    "fields": [
      [
        "Requested by",
        "Sipho Ndlovu · Finance"
      ],
      [
        "When",
        "04-Nov-2026, 9:30 AM"
      ],
      [
        "Reason",
        "FNB raised its EFT charge from 1 November."
      ]
    ],
    "status": "Waiting"
  },
  {
    "id": "RC2611020006",
    "kind": "Rate change · USDT → Naira",
    "title": "Rate change · USDT → Naira",
    "sub": "#RC2611020006 · Nov 2, 11:05 AM",
    "by": "Ifeoma Nwosu",
    "byRole": "Operations",
    "when": "Nov 2, 11:05 AM",
    "expires": "",
    "before": "₦1,480.00",
    "after": "₦1,540.00",
    "context": "",
    "fields": [],
    "status": "Approved",
    "decidedBy": "Kemi Oladipo"
  },
  {
    "id": "DP2611011420",
    "kind": "Deposit credit · ₦900,000.00",
    "title": "Deposit credit",
    "sub": "#DP2611011420 · Nov 1, 3:10 PM",
    "by": "Chidi Eze",
    "byRole": "Support",
    "when": "Nov 1, 3:10 PM",
    "expires": "",
    "before": "",
    "after": "",
    "context": "",
    "fields": [],
    "status": "Rejected",
    "decidedBy": "Ifeoma Nwosu"
  },
  {
    "id": "LM2610300002",
    "kind": "Limit raise · Rand daily",
    "title": "Limit raise",
    "sub": "#LM2610300002 · Oct 30, 9:00 AM",
    "by": "Sipho Ndlovu",
    "byRole": "Finance",
    "when": "Oct 30, 9:00 AM",
    "expires": "",
    "before": "",
    "after": "",
    "context": "",
    "fields": [],
    "status": "Expired",
    "decidedBy": "Nobody (24 h)"
  }
] as SecondApproval[];
