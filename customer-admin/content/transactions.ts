import type { StatusTone } from "@/components/ui/status";

export type TxStatus =
  | "Processing"
  | "Awaiting result"
  | "Under review"
  | "Completed"
  | "Credited"
  | "Sent"
  | "Converted"
  | "Failed"
  | "Refunded"
  | "Returned"
  | "Disputed";

export const TX_STATUS_TONES: Record<TxStatus, StatusTone> = {
  Processing: "info",
  "Awaiting result": "info",
  "Under review": "warning",
  Completed: "success",
  Credited: "success",
  Sent: "success",
  Converted: "success",
  Failed: "error",
  Refunded: "neutral",
  Returned: "neutral",
  Disputed: "orange",
};

export type TxType = "Payout" | "Deposit" | "Withdrawal" | "Conversion";
export type Field = [label: string, value: string];
export type StepState = "done" | "current" | "failed" | "todo";
export type Step = { title: string; meta?: string; state: StepState };
export type TxAction = "chat" | "reassign" | "check" | "tronscan" | "closeReturned" | "closeCompleted";

export type Transaction = {
  id: string;
  customer: string;
  customerId: string;
  type: TxType;
  assigned: string;
  status: TxStatus;
  amount: string;
  rail: string;
  initiated: string;
  updated: string;
  heroLabel: string;
  heroSub: string;
  hero: Field[];
  cards: { title: string; fields: Field[] }[];
  steps?: Step[];
  actions?: TxAction[];
  banner?: { tone: "red" | "yellow" | "blue" | "green"; title: string; body: string };
  files?: { name: string; meta: string }[];
};

export const TRANSACTIONS: readonly Transaction[] = [
  {
    "id": "GP2611041147",
    "customer": "Samson Adeyemi",
    "customerId": "CU-100482",
    "type": "Payout",
    "assigned": "Ifeoma Nwosu",
    "status": "Processing",
    "amount": "R 2,520.40",
    "rail": "FNB",
    "initiated": "04-Nov-2026",
    "updated": "04-Nov-2026",
    "heroLabel": "Recipient gets",
    "heroSub": "₦216,000.00 from Samson Adeyemi's Naira balance",
    "hero": [
      [
        "Assigned to",
        "Ifeoma Nwosu"
      ],
      [
        "Route",
        "Autopay · instant (PayShap)"
      ],
      [
        "Initiated",
        "04-Nov-2026, 11:47 AM"
      ]
    ],
    "cards": [
      {
        "title": "Amounts",
        "fields": [
          [
            "Debited",
            "₦216,000.00 (Naira)"
          ],
          [
            "Rate",
            "R 1 = ₦85.70 (Standard R 1 = ₦87.20)"
          ],
          [
            "Fee",
            "No fee"
          ],
          [
            "Recipient gets",
            "R 2,520.40"
          ],
          [
            "Customer saved",
            "₦3,240.00"
          ]
        ]
      },
      {
        "title": "Recipient",
        "fields": [
          [
            "Account name (bank check)",
            "THABO NKOSI"
          ],
          [
            "Bank and account",
            "FNB · 6234 5678 901 (Cheque)"
          ],
          [
            "Country",
            "South Africa · ZAR"
          ],
          [
            "Purpose",
            "Family support"
          ],
          [
            "Screening",
            "Clear · 04-Nov-2026"
          ]
        ]
      },
      {
        "title": "Provider response",
        "fields": [
          [
            "Provider",
            "FNB"
          ],
          [
            "Provider reference",
            "FNB-PS-88213470"
          ],
          [
            "Response",
            "202 Accepted · awaiting bank"
          ],
          [
            "Last checked",
            "11:58 AM"
          ],
          [
            "Sends",
            "1 (never re-sent automatically)"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Name",
            "Samson Adeyemi"
          ],
          [
            "Phone",
            "+234 803 214 4521"
          ],
          [
            "Email",
            "samson.adeyemi@gmail.com"
          ],
          [
            "KYC verification",
            "Verified · NIN"
          ],
          [
            "Risk flags",
            "None"
          ],
          [
            "Customer ID",
            "CU-100482"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "04-Nov-2026, 11:47 AM",
        "state": "done"
      },
      {
        "title": "₦216,000.00 held from Naira balance",
        "meta": "11:47 AM",
        "state": "done"
      },
      {
        "title": "Converted at R 1 = ₦85.70",
        "meta": "11:47 AM",
        "state": "done"
      },
      {
        "title": "Autopay checks passed",
        "meta": "11:47 AM · verification, limits, risk, provider balance",
        "state": "done"
      },
      {
        "title": "Sent to FNB",
        "meta": "11:48 AM · waiting for result",
        "state": "current"
      },
      {
        "title": "Completed",
        "state": "todo"
      }
    ],
    "actions": [
      "chat",
      "reassign",
      "check"
    ]
  },
  {
    "id": "GP2611020430",
    "customer": "Chiamaka Eze",
    "customerId": "CU-100590",
    "type": "Payout",
    "assigned": "Chidi Eze",
    "status": "Under review",
    "amount": "₦1,200,000.00",
    "rail": "Getripay",
    "initiated": "02-Nov-2026",
    "updated": "02-Nov-2026",
    "heroLabel": "Recipient gets",
    "heroSub": "From Chiamaka Eze's Naira balance · held since 4:30 PM",
    "hero": [
      [
        "Assigned to",
        "Chidi Eze"
      ],
      [
        "Route",
        "Approval · above review amount"
      ],
      [
        "Initiated",
        "02-Nov-2026, 4:30 PM"
      ]
    ],
    "banner": {
      "tone": "yellow",
      "title": "Waiting for approval",
      "body": "Above the review amount for NGN payouts (₦1,000,000.00). It goes to Getripay once an admin approves it in Approvals."
    },
    "cards": [
      {
        "title": "Recipient",
        "fields": [
          [
            "Account name (bank check)",
            "CHIAMAKA EZE"
          ],
          [
            "Bank and account",
            "Access Bank · 0456 789 123"
          ],
          [
            "Country",
            "Nigeria · NGN"
          ],
          [
            "Purpose",
            "Savings"
          ],
          [
            "Screening",
            "Clear · 02-Nov-2026"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Name",
            "Chiamaka Eze"
          ],
          [
            "Phone",
            "+234 809 118 2045"
          ],
          [
            "Email",
            "chiamaka.eze@gmail.com"
          ],
          [
            "KYC verification",
            "Yes · NIN, 12-Aug-2026"
          ],
          [
            "Risk flags",
            "None"
          ],
          [
            "Customer ID",
            "CU-100590"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "02-Nov-2026, 4:30 PM",
        "state": "done"
      },
      {
        "title": "₦1,200,000.00 held from Naira balance",
        "meta": "4:30 PM",
        "state": "done"
      },
      {
        "title": "Waiting for approval",
        "meta": "Above review amount",
        "state": "current"
      },
      {
        "title": "Sent to Getripay",
        "state": "todo"
      },
      {
        "title": "Completed",
        "state": "todo"
      }
    ],
    "actions": [
      "chat",
      "reassign"
    ]
  },
  {
    "id": "GP2611041150",
    "customer": "Thabo Mokoena",
    "customerId": "CU-100544",
    "type": "Payout",
    "assigned": "Ifeoma Nwosu",
    "status": "Awaiting result",
    "amount": "R 8,400.00",
    "rail": "FNB",
    "initiated": "04-Nov-2026",
    "updated": "04-Nov-2026",
    "heroLabel": "Recipient gets",
    "heroSub": "From Thabo Mokoena's Rand balance",
    "hero": [
      [
        "Assigned to",
        "Ifeoma Nwosu"
      ],
      [
        "Route",
        "Autopay · standard EFT"
      ],
      [
        "Initiated",
        "04-Nov-2026, 11:30 AM"
      ]
    ],
    "banner": {
      "tone": "red",
      "title": "No result from FNB for 22 minutes",
      "body": "Do not pay again. Check the status with FNB or contact the provider. The customer sees \"Processing, awaiting result\"."
    },
    "cards": [
      {
        "title": "Provider response",
        "fields": [
          [
            "Provider",
            "FNB"
          ],
          [
            "Provider reference",
            "FNB-EFT-55120931"
          ],
          [
            "Response",
            "504 Timeout · status unknown"
          ],
          [
            "Last checked",
            "11:52 AM"
          ],
          [
            "Sends",
            "1 (never re-sent automatically)"
          ]
        ]
      },
      {
        "title": "Recipient",
        "fields": [
          [
            "Account name (bank check)",
            "LINDIWE MOKOENA"
          ],
          [
            "Bank and account",
            "Standard Bank · 1004 5521 77"
          ],
          [
            "Country",
            "South Africa · ZAR"
          ],
          [
            "Purpose",
            "Rent or bills"
          ]
        ]
      },
      {
        "title": "Customer",
        "fields": [
          [
            "Name",
            "Thabo Mokoena"
          ],
          [
            "Phone",
            "+27 72 418 5530"
          ],
          [
            "Email",
            "thabo.mokoena@gmail.com"
          ],
          [
            "KYC verification",
            "Verified · SA ID"
          ],
          [
            "Risk flags",
            "None"
          ],
          [
            "Customer ID",
            "CU-100544"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "04-Nov-2026, 11:30 AM",
        "state": "done"
      },
      {
        "title": "R 8,400.00 held from Rand balance",
        "meta": "11:30 AM",
        "state": "done"
      },
      {
        "title": "Sent to FNB",
        "meta": "11:31 AM",
        "state": "done"
      },
      {
        "title": "Awaiting result",
        "meta": "FNB timed out at 11:33 AM · last check 11:52 AM",
        "state": "current"
      },
      {
        "title": "Completed or refunded",
        "state": "todo"
      }
    ],
    "actions": [
      "chat",
      "reassign",
      "check"
    ]
  },
  {
    "id": "GP2611041102",
    "customer": "Amaka Obi",
    "customerId": "CU-100571",
    "type": "Deposit",
    "assigned": "Unassigned",
    "status": "Credited",
    "amount": "₦500,000.00",
    "rail": "Getripay",
    "initiated": "04-Nov-2026",
    "updated": "04-Nov-2026",
    "heroLabel": "Amount credited",
    "heroSub": "To Amaka Obi's Naira balance",
    "hero": [
      [
        "Rail",
        "Getripay · dedicated account"
      ],
      [
        "Sender",
        "AMAKA OBI · Zenith Bank"
      ],
      [
        "Credited",
        "04-Nov-2026, 11:02 AM"
      ]
    ],
    "cards": [
      {
        "title": "Deposit",
        "fields": [
          [
            "Sender name",
            "AMAKA OBI"
          ],
          [
            "Sender bank",
            "Zenith Bank"
          ],
          [
            "Dedicated account",
            "Getripay · 9012 345 678"
          ],
          [
            "Session ID",
            "000015261104110211223344"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Detected by Getripay",
        "meta": "04-Nov-2026, 11:02 AM",
        "state": "done"
      },
      {
        "title": "Matched to account 9012 345 678",
        "meta": "11:02 AM",
        "state": "done"
      },
      {
        "title": "Name check passed",
        "meta": "AMAKA OBI = account name",
        "state": "done"
      },
      {
        "title": "Credited to Naira balance",
        "meta": "11:02 AM",
        "state": "done"
      }
    ],
    "files": [
      {
        "name": "Deposit-advice-GP2611041102.pdf",
        "meta": "PDF · 48 KB"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2611040915",
    "customer": "Thandi Dlamini",
    "customerId": "CU-100498",
    "type": "Withdrawal",
    "assigned": "Auto (Autopay)",
    "status": "Sent",
    "amount": "499.00 USDT",
    "rail": "Bybit",
    "initiated": "04-Nov-2026",
    "updated": "04-Nov-2026",
    "heroLabel": "Wallet received",
    "heroSub": "500.00 USDT from Thandi Dlamini's USDT balance",
    "hero": [
      [
        "Network",
        "TRC20"
      ],
      [
        "Network fee",
        "1.00 USDT"
      ],
      [
        "Sent",
        "04-Nov-2026, 9:16 AM"
      ]
    ],
    "cards": [
      {
        "title": "Destination",
        "fields": [
          [
            "Label",
            "My Binance"
          ],
          [
            "Address",
            "TQ9xV2mR8nB4cK7pL1wE5hJ3sD6fG0k3Pa"
          ],
          [
            "Address added",
            "20-Oct-2026 (waiting period passed)"
          ],
          [
            "Transaction hash",
            "7a3c91e2d0…5be4e91b"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Withdrawal created",
        "meta": "04-Nov-2026, 9:15 AM",
        "state": "done"
      },
      {
        "title": "500.00 USDT held",
        "meta": "9:15 AM",
        "state": "done"
      },
      {
        "title": "Autopay checks passed",
        "meta": "9:15 AM",
        "state": "done"
      },
      {
        "title": "Broadcast by Bybit",
        "meta": "9:16 AM · hash 7a3c91e2…5be4e91b",
        "state": "done"
      }
    ],
    "files": [
      {
        "name": "Ovashap-receipt-GP2611040915.pdf",
        "meta": "PDF · 48 KB"
      }
    ],
    "actions": [
      "chat",
      "tronscan"
    ]
  },
  {
    "id": "GP2611040840",
    "customer": "Musa Ibrahim",
    "customerId": "CU-100560",
    "type": "Conversion",
    "assigned": "Auto",
    "status": "Converted",
    "amount": "R 9,200.00",
    "rail": "Internal",
    "initiated": "04-Nov-2026",
    "updated": "04-Nov-2026",
    "heroLabel": "Customer got",
    "heroSub": "From ₦788,440.00 in Musa Ibrahim's Naira balance",
    "hero": [
      [
        "Pair",
        "NGN → ZAR (via USDT)"
      ],
      [
        "Quote",
        "Q-88213-NZ"
      ],
      [
        "Completed",
        "04-Nov-2026, 8:40 AM"
      ]
    ],
    "cards": [
      {
        "title": "Rates",
        "fields": [
          [
            "Ovashap rate",
            "R 1 = ₦85.70"
          ],
          [
            "Standard rate",
            "R 1 = ₦87.20"
          ],
          [
            "USDT/NGN used",
            "₦1,505.00"
          ],
          [
            "USDT/ZAR used",
            "R 17.56"
          ],
          [
            "Spread earned",
            "₦13,800.00 (NGN equivalent)"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Quote created",
        "meta": "04-Nov-2026, 8:40 AM · valid 30 s",
        "state": "done"
      },
      {
        "title": "Confirmed with PIN",
        "meta": "8:40 AM",
        "state": "done"
      },
      {
        "title": "Converted",
        "meta": "8:40 AM · both balances updated",
        "state": "done"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2611031358",
    "customer": "Adebayo Johnson",
    "customerId": "CU-100455",
    "type": "Payout",
    "assigned": "Chidi Eze",
    "status": "Refunded",
    "amount": "₦150,000.00",
    "rail": "Getripay",
    "initiated": "03-Nov-2026",
    "updated": "03-Nov-2026",
    "heroLabel": "Refunded to customer",
    "heroSub": "Back to Adebayo Johnson's Naira balance",
    "hero": [
      [
        "Assigned to",
        "Chidi Eze"
      ],
      [
        "Reason",
        "Recipient bank rejected the account"
      ],
      [
        "Refunded",
        "03-Nov-2026, 1:58 PM"
      ]
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "03-Nov-2026, 1:50 PM",
        "state": "done"
      },
      {
        "title": "Sent to Getripay",
        "meta": "1:51 PM",
        "state": "done"
      },
      {
        "title": "Failed at the bank",
        "meta": "1:57 PM · account closed",
        "state": "failed"
      },
      {
        "title": "Refunded to Naira balance",
        "meta": "1:58 PM",
        "state": "done"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2610300811",
    "customer": "Kelechi Nwankwo",
    "customerId": "CU-100421",
    "type": "Payout",
    "assigned": "Bola Akande",
    "status": "Disputed",
    "amount": "₦320,000.00",
    "rail": "Getripay",
    "initiated": "30-Oct-2026",
    "updated": "03-Nov-2026",
    "heroLabel": "Recipient got (per provider)",
    "heroSub": "From Kelechi Nwankwo's Naira balance",
    "hero": [
      [
        "Assigned to",
        "Bola Akande"
      ],
      [
        "Dispute opened",
        "03-Nov-2026"
      ],
      [
        "Trace",
        "TRC-2291"
      ]
    ],
    "banner": {
      "tone": "red",
      "title": "Customer says the recipient did not receive ₦320,000.00",
      "body": "Getripay confirmed success on 30-Oct-2026. A trace was raised with Getripay on 01-Nov-2026 (ref TRC-2291). Opened by Bola Akande."
    },
    "cards": [
      {
        "title": "Dispute",
        "fields": [
          [
            "Customer report",
            "\"My sister has not received it.\""
          ],
          [
            "Raised with provider",
            "01-Nov-2026 · TRC-2291"
          ],
          [
            "Provider answer",
            "Pending"
          ],
          [
            "Opened by",
            "Bola Akande"
          ]
        ]
      },
      {
        "title": "Recipient",
        "fields": [
          [
            "Account name (bank check)",
            "NNEKA NWANKWO"
          ],
          [
            "Bank and account",
            "Access Bank · 0698 223 104"
          ],
          [
            "Country",
            "Nigeria · NGN"
          ],
          [
            "Purpose",
            "Family support"
          ]
        ]
      }
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "30-Oct-2026, 8:11 AM",
        "state": "done"
      },
      {
        "title": "Sent to Getripay",
        "meta": "8:11 AM",
        "state": "done"
      },
      {
        "title": "Completed",
        "meta": "8:12 AM · Getripay ref GTP-30448812",
        "state": "done"
      },
      {
        "title": "Disputed",
        "meta": "03-Nov-2026 · customer report: not received",
        "state": "current"
      },
      {
        "title": "Resolved",
        "state": "todo"
      }
    ],
    "actions": [
      "chat",
      "closeReturned",
      "closeCompleted"
    ]
  },
  {
    "id": "GP2610280910",
    "customer": "Lerato Mokoena",
    "customerId": "CU-100517",
    "type": "Payout",
    "assigned": "Ifeoma Nwosu",
    "status": "Returned",
    "amount": "R 1,200.00",
    "rail": "FNB",
    "initiated": "28-Oct-2026",
    "updated": "02-Nov-2026",
    "heroLabel": "Returned to customer",
    "heroSub": "Back to Lerato Mokoena's Rand balance after an FNB recall",
    "hero": [
      [
        "Assigned to",
        "Ifeoma Nwosu"
      ],
      [
        "Closed as",
        "Returned"
      ],
      [
        "Updated",
        "02-Nov-2026"
      ]
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "28-Oct-2026, 9:10 AM",
        "state": "done"
      },
      {
        "title": "Completed",
        "meta": "9:12 AM",
        "state": "done"
      },
      {
        "title": "Disputed",
        "meta": "31-Oct-2026",
        "state": "done"
      },
      {
        "title": "Returned",
        "meta": "02-Nov-2026 · FNB recall credited",
        "state": "done"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2611030922",
    "customer": "Peter Dlamini",
    "customerId": "CU-100377",
    "type": "Payout",
    "assigned": "Auto (Autopay)",
    "status": "Completed",
    "amount": "R 4,800.00",
    "rail": "FNB",
    "initiated": "03-Nov-2026",
    "updated": "03-Nov-2026",
    "heroLabel": "Recipient got",
    "heroSub": "From Peter Dlamini's Rand balance",
    "hero": [
      [
        "Route",
        "Autopay · instant (PayShap)"
      ],
      [
        "Completed",
        "03-Nov-2026, 9:23 AM"
      ]
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "03-Nov-2026, 9:22 AM",
        "state": "done"
      },
      {
        "title": "Sent to FNB",
        "meta": "9:22 AM",
        "state": "done"
      },
      {
        "title": "Completed",
        "meta": "9:23 AM",
        "state": "done"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2611030701",
    "customer": "Aisha Bello",
    "customerId": "CU-100640",
    "type": "Payout",
    "assigned": "Auto (Autopay)",
    "status": "Failed",
    "amount": "₦85,000.00",
    "rail": "Getripay",
    "initiated": "03-Nov-2026",
    "updated": "03-Nov-2026",
    "heroLabel": "Payout failed",
    "heroSub": "₦85,000.00 returned to Aisha Bello's Naira balance",
    "hero": [
      [
        "Route",
        "Autopay"
      ],
      [
        "Failed",
        "03-Nov-2026, 7:02 AM"
      ]
    ],
    "steps": [
      {
        "title": "Payout created",
        "meta": "03-Nov-2026, 7:01 AM",
        "state": "done"
      },
      {
        "title": "Sent to Getripay",
        "meta": "7:01 AM",
        "state": "done"
      },
      {
        "title": "Failed",
        "meta": "7:02 AM · invalid account number",
        "state": "failed"
      }
    ],
    "actions": [
      "chat"
    ]
  },
  {
    "id": "GP2611021145",
    "customer": "Ngozi Okeke",
    "customerId": "CU-100533",
    "type": "Deposit",
    "assigned": "Auto",
    "status": "Credited",
    "amount": "₦2,400,000.00",
    "rail": "Getripay",
    "initiated": "02-Nov-2026",
    "updated": "02-Nov-2026",
    "heroLabel": "Amount credited",
    "heroSub": "To Ngozi Okeke's Naira balance",
    "hero": [
      [
        "Rail",
        "Getripay · dedicated account"
      ],
      [
        "Sender",
        "NGOZI OKEKE · UBA"
      ]
    ],
    "steps": [
      {
        "title": "Detected by Getripay",
        "state": "done"
      },
      {
        "title": "Credited to Naira balance",
        "state": "done"
      }
    ],
    "actions": [
      "chat"
    ]
  }
] as Transaction[];

export const transactionById = (id: string) => TRANSACTIONS.find((tx) => tx.id === id);

export type TxTab = "all" | "processing" | "awaiting" | "review" | "completed" | "failed" | "refunded" | "returned" | "disputed";

export const TX_TABS: readonly { value: TxTab; label: string; count: number; statuses?: readonly TxStatus[] }[] = [
  { value: "all", label: "All", count: 1284 },
  { value: "processing", label: "Processing", count: 36, statuses: ["Processing"] },
  { value: "awaiting", label: "Awaiting result", count: 14, statuses: ["Awaiting result"] },
  { value: "review", label: "Under review", count: 12, statuses: ["Under review"] },
  { value: "completed", label: "Completed", count: 1180, statuses: ["Completed", "Credited", "Sent", "Converted"] },
  { value: "failed", label: "Failed", count: 9, statuses: ["Failed"] },
  { value: "refunded", label: "Refunded", count: 21, statuses: ["Refunded"] },
  { value: "returned", label: "Returned", count: 3, statuses: ["Returned"] },
  { value: "disputed", label: "Disputed", count: 5, statuses: ["Disputed"] },
];

export const TX_KPIS = [
  { label: "Total transactions", value: "1,284", dot: "total" },
  { label: "Completed", value: "1,180", dot: "success" },
  { label: "In progress or waiting", value: "62", dot: "pending" },
  { label: "Failed, refunded or returned", value: "33", dot: "cancelled" },
] as const;

export const TX_TYPE_OPTIONS = [
  { value: "all", label: "All types" },
  { value: "Payout", label: "Payout" },
  { value: "Deposit", label: "Deposit" },
  { value: "Withdrawal", label: "Withdrawal" },
  { value: "Conversion", label: "Conversion" },
] as const;

export const TX_RAIL_OPTIONS = [
  { value: "all", label: "All rails" },
  { value: "Getripay", label: "Getripay" },
  { value: "FNB", label: "FNB" },
  { value: "Bybit", label: "Bybit" },
  { value: "Internal", label: "Internal" },
] as const;

export const DATE_OPTIONS = [
  { value: "any", label: "By date" },
  { value: "today", label: "Today" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "month", label: "This month" },
] as const;

export const TX_SORT_OPTIONS = [
  { value: "newest", label: "Newest" },
  { value: "oldest", label: "Oldest" },
  { value: "amount-high", label: "Amount, high to low" },
  { value: "amount-low", label: "Amount, low to high" },
] as const;

export const DISPUTE_REASONS = [
  "Recipient says money not received",
  "Customer sent to the wrong account",
  "Amount received is different",
  "Duplicate payment",
  "Customer did not make this payment",
  "Other (explain in the note)",
] as const;
