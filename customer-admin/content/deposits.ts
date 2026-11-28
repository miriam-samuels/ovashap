export type DepositKind = "mismatch" | "unmatched" | "report";

export type DepositCase = {
  id: string;
  kind: DepositKind;
  customer: string;
  amount: string;
  sender: string;
  rail: string;
  received: string;
  title: string;
  sub: string;
  sections: { title: string; fields: [string, string][] }[];
  suggestion?: { title: string; body: string };
  file?: { name: string; meta: string };
};

export const DEPOSIT_CASES: readonly DepositCase[] = [
  {
    "id": "DP2611041006",
    "kind": "mismatch",
    "customer": "Samson Adeyemi",
    "amount": "₦750,000.00",
    "sender": "ADEBAYO JOHNSON · Access Bank",
    "rail": "Getripay",
    "received": "10:05 AM",
    "title": "Received",
    "sub": "Into Samson Adeyemi's Naira account 9012 345 678 · 10:05 AM",
    "sections": [
      {
        "title": "Names",
        "fields": [
          [
            "Account holder",
            "SAMSON ADEYEMI"
          ],
          [
            "Sender",
            "ADEBAYO JOHNSON"
          ],
          [
            "Match score",
            "Low (12%)"
          ]
        ]
      },
      {
        "title": "Sender",
        "fields": [
          [
            "Bank",
            "Access Bank · 0698 ***104"
          ],
          [
            "Previous deposits from this sender",
            "None"
          ],
          [
            "Screening",
            "Clear"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Verified",
            "Yes · NIN"
          ],
          [
            "Deposits in 30 days",
            "6 · ₦2,400,000.00"
          ],
          [
            "Risk flags",
            "None"
          ]
        ]
      }
    ]
  },
  {
    "id": "DP2611040822",
    "kind": "mismatch",
    "customer": "Lerato Mokoena",
    "amount": "R 12,000.00",
    "sender": "THEMBA SITHOLE · Absa",
    "rail": "FNB",
    "received": "8:22 AM",
    "title": "Received",
    "sub": "Into Lerato Mokoena's Rand account 6289 4410 237 · 8:22 AM",
    "sections": [
      {
        "title": "Names",
        "fields": [
          [
            "Account holder",
            "LERATO MOKOENA"
          ],
          [
            "Sender",
            "THEMBA SITHOLE"
          ],
          [
            "Match score",
            "Low (8%)"
          ]
        ]
      },
      {
        "title": "Sender",
        "fields": [
          [
            "Bank",
            "Absa · 4071 ***5530"
          ],
          [
            "Previous deposits from this sender",
            "2 · credited"
          ],
          [
            "Screening",
            "Clear"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Verified",
            "Yes · SA ID"
          ],
          [
            "Deposits in 30 days",
            "4 · R 31,500.00"
          ],
          [
            "Risk flags",
            "None"
          ]
        ]
      }
    ]
  },
  {
    "id": "DP2611032011",
    "kind": "mismatch",
    "customer": "Ngozi Okeke",
    "amount": "₦620,000.00",
    "sender": "OKEKE VENTURES LTD · UBA",
    "rail": "Getripay",
    "received": "Nov 3",
    "title": "Received",
    "sub": "Into Ngozi Okeke's Naira account 9013 774 120 · Nov 3",
    "sections": [
      {
        "title": "Names",
        "fields": [
          [
            "Account holder",
            "NGOZI OKEKE"
          ],
          [
            "Sender",
            "OKEKE VENTURES LTD"
          ],
          [
            "Match score",
            "Partial (54%)"
          ]
        ]
      },
      {
        "title": "Sender",
        "fields": [
          [
            "Bank",
            "UBA · 1022 ***881"
          ],
          [
            "Previous deposits from this sender",
            "11 · credited"
          ],
          [
            "Screening",
            "Clear"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Verified",
            "Yes · NIN"
          ],
          [
            "Deposits in 30 days",
            "9 · ₦8,700,000.00"
          ],
          [
            "Risk flags",
            "None"
          ]
        ]
      }
    ]
  },
  {
    "id": "DP2611041530",
    "kind": "unmatched",
    "customer": "Not matched",
    "amount": "R 5,000.00",
    "sender": "SAMSON ADEYEMI · Standard Bank",
    "rail": "FNB",
    "received": "3:30 PM",
    "title": "Received, not matched",
    "sub": "Into Ovashap FNB 6289 4410 237 · 3:30 PM · reference GPZ7K4Q2",
    "sections": [
      {
        "title": "Why it was not matched",
        "fields": [
          [
            "Reference used",
            "GPZ7K4Q2"
          ],
          [
            "Closest real reference",
            "GPZ-7K4Q2M (1 character missing)"
          ],
          [
            "Sender",
            "SAMSON ADEYEMI · Standard Bank"
          ]
        ]
      }
    ],
    "suggestion": {
      "title": "Samson Adeyemi · CU-100482",
      "body": "Reference GPZ-7K4Q2M · same name as sender · open report #CL2611041530 for R 5,000.00"
    }
  },
  {
    "id": "DP2611040905",
    "kind": "unmatched",
    "customer": "Not matched",
    "amount": "₦45,000.00",
    "sender": "BLESSING UDO · Opay",
    "rail": "Getripay",
    "received": "9:05 AM",
    "title": "Received, not matched",
    "sub": "Into Ovashap Getripay 0011 223 344 · 9:05 AM · no reference",
    "sections": [
      {
        "title": "Why it was not matched",
        "fields": [
          [
            "Reference used",
            "None"
          ],
          [
            "Closest real reference",
            "No close match"
          ],
          [
            "Sender",
            "BLESSING UDO · Opay"
          ]
        ]
      }
    ]
  },
  {
    "id": "DP2611031240",
    "kind": "unmatched",
    "customer": "Not matched",
    "amount": "120.00 USDT",
    "sender": "TRC20 · TJk2…9qWm",
    "rail": "Bybit",
    "received": "Nov 3",
    "title": "Received, not matched",
    "sub": "Into Ovashap Bybit main account · Nov 3 · no memo",
    "sections": [
      {
        "title": "Why it was not matched",
        "fields": [
          [
            "Reference used",
            "None (no memo)"
          ],
          [
            "Closest real reference",
            "No close match"
          ],
          [
            "Sender",
            "TJk2…9qWm"
          ]
        ]
      }
    ]
  },
  {
    "id": "CL2611041530",
    "kind": "report",
    "customer": "Samson Adeyemi",
    "amount": "R 5,000.00",
    "sender": "Samson Adeyemi · Standard Bank",
    "rail": "FNB",
    "received": "3:31 PM",
    "title": "Customer says they sent",
    "sub": "Samson Adeyemi · Standard Bank · 04-Nov-2026, about 3:30 PM",
    "sections": [
      {
        "title": "Report",
        "fields": [
          [
            "Reference used",
            "GPZ7K4Q2"
          ],
          [
            "Sender name",
            "Samson Adeyemi"
          ],
          [
            "Submitted",
            "04-Nov-2026, 3:31 PM"
          ]
        ]
      }
    ],
    "suggestion": {
      "title": "Possible match: #DP2611041530",
      "body": "R 5,000.00 · FNB · 3:30 PM · reference GPZ7K4Q2"
    },
    "file": {
      "name": "Proof-of-payment.pdf",
      "meta": "PDF · 212 KB"
    }
  },
  {
    "id": "CL2611030815",
    "kind": "report",
    "customer": "Aisha Bello",
    "amount": "₦200,000.00",
    "sender": "Aisha Bello · GTBank",
    "rail": "Getripay",
    "received": "Nov 3",
    "title": "Customer says they sent",
    "sub": "Aisha Bello · GTBank · 03-Nov-2026, about 8:10 AM",
    "sections": [
      {
        "title": "Report",
        "fields": [
          [
            "Reference used",
            "GPN4R8T1"
          ],
          [
            "Sender name",
            "Aisha Bello"
          ],
          [
            "Submitted",
            "03-Nov-2026, 8:15 AM"
          ]
        ]
      }
    ],
    "file": {
      "name": "Transfer-receipt.png",
      "meta": "PNG · 340 KB"
    }
  }
] as DepositCase[];

export const DEPOSIT_TABS: readonly { value: DepositKind; label: string }[] = [
  { value: "mismatch", label: "Name mismatch" },
  { value: "unmatched", label: "Unmatched" },
  { value: "report", label: "Missing-deposit reports" },
];

export const RESOLVED_THIS_WEEK = 17;

export const CREDIT_REASONS = [
  "Customer confirmed the sender (family member)",
  "Customer confirmed the sender (own business account)",
  "Matched to a missing-deposit report",
  "Other (explain in the note)",
] as const;

export const RETURN_REASONS = [
  "We could not confirm this transfer was meant for your account",
  "The sender asked for the money back",
  "We could not match this deposit to an account",
] as const;

export const needsSecondApproval = (deposit: DepositCase) =>
  deposit.amount.startsWith("₦") && Number(deposit.amount.replace(/[^\d.]/g, "")) >= 1_000_000;

export const creditTarget = (deposit: DepositCase) =>
  deposit.kind === "unmatched" ? (deposit.suggestion ? "Samson Adeyemi" : "customer") : deposit.customer;
