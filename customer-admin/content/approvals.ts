import type { ChipTone } from "@/components/ui/detail-modal-parts";

export type ApprovalQueue = "NGN payouts" | "ZAR payouts" | "USDT withdrawals";

export type Approval = {
  id: string;
  customer: string;
  amount: string;
  cur: "NGN" | "ZAR" | "USDT";
  dest: string;
  why: string;
  whyTone: ChipTone;
  waiting: string;
  queue: ApprovalQueue;
  held: string;
  whyBody: string;
  recipient: [string, string][];
  customerInfo: [string, string][];
  approveBody: string;
  approveLabel?: string;
  warning?: { title: string; body: string };
  superOnly?: boolean;
};

export const APPROVALS: readonly Approval[] = [
  {
    "id": "GP2611020430",
    "customer": "Chiamaka Eze",
    "amount": "₦1,200,000.00",
    "cur": "NGN",
    "dest": "To CHIAMAKA EZE · Access Bank",
    "why": "Above review amount",
    "whyTone": "warning",
    "waiting": "Waiting 1 h 12 m",
    "queue": "NGN payouts",
    "held": "From Chiamaka Eze's Naira balance · held since 4:30 PM",
    "whyBody": "Review amount for NGN payouts is ₦1,000,000.00 (set in Autopay).",
    "recipient": [
      [
        "Account name (bank check)",
        "CHIAMAKA EZE"
      ],
      [
        "Bank",
        "Access Bank · 0456 789 123"
      ],
      [
        "Same name as customer",
        "Yes"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Yes · NIN, 12-Aug-2026"
      ],
      [
        "Account age",
        "84 days"
      ],
      [
        "Payouts in last 30 days",
        "7 · ₦2,950,000.00"
      ],
      [
        "Daily limit used",
        "₦1,200,000.00 of ₦5,000,000.00"
      ],
      [
        "Risk flags",
        "None"
      ]
    ],
    "approveBody": "You are about to send ₦1,200,000.00 to CHIAMAKA EZE (Access Bank · 0456 789 123). This can’t be undone once Getripay accepts it. Kindly click \"Approve and send\" to confirm."
  },
  {
    "id": "GP2611041201",
    "customer": "Kunle Adeyemi",
    "amount": "R 15,400.00",
    "cur": "ZAR",
    "dest": "To SIPHO ZULU · Capitec",
    "why": "First payout to new recipient",
    "whyTone": "info",
    "waiting": "Waiting 18 m",
    "queue": "ZAR payouts",
    "held": "From Kunle Adeyemi's Rand balance · held since 4:24 PM",
    "whyBody": "SIPHO ZULU was added as a recipient 14 minutes before this payout. First payouts to recipients added in the last 24 h wait for a person.",
    "recipient": [
      [
        "Account name (bank check)",
        "SIPHO ZULU"
      ],
      [
        "Bank",
        "Capitec · 1452 334 908"
      ],
      [
        "Recipient added",
        "Today, 4:10 PM · from a known device"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Verified · SA ID, 03-Apr-2026"
      ],
      [
        "Account age",
        "216 days"
      ],
      [
        "Payouts in last 30 days",
        "12 · R 96,300.00"
      ],
      [
        "Daily limit used",
        "R 15,400.00 of R 100,000.00"
      ],
      [
        "Risk flags",
        "None"
      ]
    ],
    "approveBody": "You are about to send R 15,400.00 to SIPHO ZULU (Capitec · 1452 334 908). This can’t be undone once FNB accepts it. Kindly click \"Approve and send\" to confirm."
  },
  {
    "id": "GP2611041205",
    "customer": "Femi Balogun",
    "amount": "₦640,000.00",
    "cur": "NGN",
    "dest": "To ADA EZE · GTBank",
    "why": "Flagged customer",
    "whyTone": "error",
    "waiting": "Waiting 12 m",
    "queue": "NGN payouts",
    "held": "From Femi Balogun's Naira balance · held since 4:28 PM",
    "whyBody": "Flagged by Musa Abdullahi (Operations) on 01-Nov-2026: password reset from a new device, then 3 wrong PINs.",
    "warning": {
      "title": "Call the customer before approving",
      "body": "Confirm the payout on the phone number on file, not a number given in chat."
    },
    "recipient": [
      [
        "Account name (bank check)",
        "ADA EZE"
      ],
      [
        "Bank",
        "GTBank · 0123 456 789"
      ],
      [
        "Same name as customer",
        "No"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Verified · NIN, 20-May-2026"
      ],
      [
        "Account age",
        "169 days"
      ],
      [
        "Payouts in last 30 days",
        "3 · ₦410,000.00"
      ],
      [
        "Daily limit used",
        "₦640,000.00 of ₦5,000,000.00"
      ],
      [
        "Risk flags",
        "Flagged · new device and password reset"
      ]
    ],
    "approveBody": "You are about to send ₦640,000.00 to ADA EZE (GTBank · 0123 456 789). This can’t be undone once Getripay accepts it. Kindly click \"Approve and send\" to confirm."
  },
  {
    "id": "GP2611041210",
    "customer": "Thandi Dlamini",
    "amount": "2,000.00 USDT",
    "cur": "USDT",
    "dest": "To 0x7A3f…c0D1 · BEP20",
    "why": "Low provider balance",
    "whyTone": "orange",
    "waiting": "Waiting 9 m",
    "queue": "USDT withdrawals",
    "held": "From Thandi Dlamini's USDT balance · held since 4:33 PM",
    "whyBody": "Bybit USDT balance is 1,450.00 USDT, below this withdrawal. It can be approved now and goes out after the next top-up.",
    "warning": {
      "title": "Bybit balance is too low to send this now",
      "body": "Approving queues it. It sends by itself once Bybit has enough. Start a rebalance from Provider balances."
    },
    "recipient": [
      [
        "Wallet address",
        "0x7A3f9C21…b84c0D1"
      ],
      [
        "Network",
        "BEP20 · network fee 0.80 USDT"
      ],
      [
        "Address saved",
        "12 days ago · used 3 times"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Verified · SA ID, 18-Feb-2026"
      ],
      [
        "Account age",
        "260 days"
      ],
      [
        "Payouts in last 30 days",
        "5 · 6,800.00 USDT"
      ],
      [
        "Daily limit used",
        "2,000.00 USDT of 10,000.00 USDT"
      ],
      [
        "Risk flags",
        "None"
      ]
    ],
    "approveLabel": "Approve · send when funded",
    "approveBody": "You are about to approve 2,000.00 USDT to 0x7A3f9C21…b84c0D1 (BEP20). It sends by itself once Bybit has enough. Kindly click \"Approve\" to confirm."
  },
  {
    "id": "GP2611041214",
    "customer": "Grace Okon",
    "amount": "₦95,000.00",
    "cur": "NGN",
    "dest": "To IBRAHIM SANI · Opay",
    "why": "Screening hit",
    "whyTone": "error",
    "waiting": "Waiting 4 m",
    "queue": "NGN payouts",
    "held": "From Grace Okon's Naira balance · held since 4:37 PM",
    "whyBody": "The recipient name is an 87% match with a watchlist entry (sanctions list). Only a Super Admin can approve.",
    "warning": {
      "title": "Possible watchlist match",
      "body": "Check date of birth and location before approving. Your decision and reason are saved in the audit log."
    },
    "recipient": [
      [
        "Account name (bank check)",
        "IBRAHIM SANI"
      ],
      [
        "Bank",
        "Opay · 8034 112 908"
      ],
      [
        "Same name as customer",
        "No"
      ],
      [
        "Screening",
        "Possible match · 87% · sanctions list"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Verified · NIN, 09-Jul-2026"
      ],
      [
        "Account age",
        "118 days"
      ],
      [
        "Payouts in last 30 days",
        "9 · ₦720,000.00"
      ],
      [
        "Daily limit used",
        "₦95,000.00 of ₦5,000,000.00"
      ],
      [
        "Risk flags",
        "None"
      ]
    ],
    "superOnly": true,
    "approveBody": "You are about to send ₦95,000.00 to IBRAHIM SANI (Opay · 8034 112 908) despite a possible watchlist match. Kindly click \"Approve and send\" to confirm."
  },
  {
    "id": "GP2611041219",
    "customer": "Peter Nwosu",
    "amount": "R 3,200.00",
    "cur": "ZAR",
    "dest": "To NALEDI DUBE · FNB",
    "why": "Autopay off",
    "whyTone": "info",
    "waiting": "Waiting 2 m",
    "queue": "ZAR payouts",
    "held": "From Peter Nwosu's Rand balance · held since 4:39 PM",
    "whyBody": "Rand autopay has been off since 10:05 AM (FNB API errors). Approved Rand payouts go to the manual payout queue.",
    "warning": {
      "title": "This payout will be sent by hand",
      "body": "Approving moves it to Manual payouts, where someone sends it from the FNB portal and adds the reference."
    },
    "recipient": [
      [
        "Account name (bank check)",
        "NALEDI DUBE"
      ],
      [
        "Bank",
        "FNB · 6278 990 1145"
      ],
      [
        "Same name as customer",
        "No"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "customerInfo": [
      [
        "KYC verification",
        "Verified · NIN, 30-Jan-2026"
      ],
      [
        "Account age",
        "279 days"
      ],
      [
        "Payouts in last 30 days",
        "6 · R 18,750.00"
      ],
      [
        "Daily limit used",
        "R 3,200.00 of R 100,000.00"
      ],
      [
        "Risk flags",
        "None"
      ]
    ],
    "approveLabel": "Approve · send manually",
    "approveBody": "You are about to approve R 3,200.00 to NALEDI DUBE (FNB · 6278 990 1145). It moves to Manual payouts. Kindly click \"Approve\" to confirm."
  }
] as Approval[];

export const APPROVAL_TABS = [
  { value: "All", label: "All", count: 12 },
  { value: "NGN payouts", label: "NGN payouts", count: 6 },
  { value: "ZAR payouts", label: "ZAR payouts", count: 4 },
  { value: "USDT withdrawals", label: "USDT withdrawals", count: 2 },
] as const;

export const APPROVAL_KPIS = [
  { label: "Waiting for approval", value: "12", dot: "pending" },
  { label: "Oldest waiting (target 2 h)", value: "1 h 12 m", dot: "total" },
  { label: "Approved today", value: "48", dot: "success" },
  { label: "Rejected today", value: "3", dot: "cancelled" },
] as const;

export const REJECT_REASONS = [
  "We could not confirm this payment request",
  "The recipient details look wrong",
  "This payout breaks our terms of use",
  "Please contact support about this payout",
] as const;

export const OLDEST_NEWEST = [
  { value: "oldest", label: "Oldest first" },
  { value: "newest", label: "Newest first" },
] as const;
