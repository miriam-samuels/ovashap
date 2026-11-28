export type KycCheck = {
  id: string;
  name: string;
  customerId: string;
  country: string;
  doc: string;
  why: string;
  waiting: string;
  faceLow?: boolean;
  hit?: { title: string; body: string };
  checks: [string, string][];
  details: [string, string][];
};

export const KYC_CHECKS: readonly KycCheck[] = [
  {
    "id": "K1",
    "name": "Thandi Nkosi",
    "customerId": "CU-100601",
    "country": "South Africa",
    "doc": "Smart ID card",
    "why": "Face match 71%",
    "waiting": "20 min ago",
    "faceLow": true,
    "checks": [
      [
        "Name on ID",
        "THANDI P NKOSI"
      ],
      [
        "Name on profile",
        "Thandi Nkosi"
      ],
      [
        "Face match",
        "71% (needs 80%)"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "details": [
      [
        "ID number",
        "•••••••• 0083"
      ],
      [
        "Date of birth",
        "**-***-1996"
      ],
      [
        "Submitted",
        "04-Nov-2026, 1:40 PM · 2nd try"
      ]
    ]
  },
  {
    "id": "K2",
    "name": "Emeka Nwankwo",
    "customerId": "CU-100655",
    "country": "Nigeria",
    "doc": "NIN slip",
    "why": "Screening hit",
    "waiting": "45 min ago",
    "hit": {
      "title": "Possible screening match",
      "body": "\"Emeka C. Nwankwo\" on a sanctions list (62% match, different date of birth). Only a Super Admin can approve, with a note."
    },
    "checks": [
      [
        "Name on ID",
        "EMEKA NWANKWO"
      ],
      [
        "Name on profile",
        "Emeka Nwankwo"
      ],
      [
        "Face match",
        "96%"
      ],
      [
        "Screening",
        "Possible match"
      ]
    ],
    "details": [
      [
        "ID number",
        "•••• ••• 3307"
      ],
      [
        "Date of birth",
        "**-***-1988"
      ],
      [
        "Submitted",
        "04-Nov-2026, 1:15 PM"
      ]
    ]
  },
  {
    "id": "K3",
    "name": "Bongani Zulu",
    "customerId": "CU-100658",
    "country": "South Africa",
    "doc": "Passport",
    "why": "Name differs from profile",
    "waiting": "1 h ago",
    "checks": [
      [
        "Name on passport",
        "BONGANI S ZULU"
      ],
      [
        "Name on profile",
        "Bongani Sizwe"
      ],
      [
        "Face match",
        "91%"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "details": [
      [
        "Passport number",
        "••••• 4471"
      ],
      [
        "Date of birth",
        "**-***-1992"
      ],
      [
        "Submitted",
        "04-Nov-2026, 12:58 PM"
      ]
    ]
  },
  {
    "id": "K4",
    "name": "Halima Sani",
    "customerId": "CU-100661",
    "country": "Nigeria",
    "doc": "Voter's card",
    "why": "Document blurry",
    "waiting": "2 h ago",
    "checks": [
      [
        "Name on ID",
        "Unreadable"
      ],
      [
        "Name on profile",
        "Halima Sani"
      ],
      [
        "Face match",
        "84%"
      ],
      [
        "Screening",
        "Clear"
      ]
    ],
    "details": [
      [
        "ID number",
        "Unreadable"
      ],
      [
        "Date of birth",
        "**-***-1998"
      ],
      [
        "Submitted",
        "04-Nov-2026, 11:52 AM"
      ]
    ]
  }
] as KycCheck[];

export type KycDecision = { name: string; customerId: string; doc: string; result: "Approved" | "Rejected"; by: string; when: string };

export const KYC_DECIDED: readonly KycDecision[] = [
  {
    "name": "Samson Adeyemi",
    "customerId": "CU-100482",
    "doc": "NIN slip",
    "result": "Approved",
    "by": "Automatically",
    "when": "12-Mar-2026"
  },
  {
    "name": "Aisha Bello",
    "customerId": "CU-100640",
    "doc": "NIN slip",
    "result": "Approved",
    "by": "Ifeoma Nwosu",
    "when": "28-Oct-2026"
  },
  {
    "name": "Chinedu Obi",
    "customerId": "CU-100612",
    "doc": "Driver’s licence",
    "result": "Rejected",
    "by": "Ifeoma Nwosu",
    "when": "01-Nov-2026"
  }
] as KycDecision[];

export const KYC_PENDING_EXTRA = 33;

export const KYC_REJECT_REASONS = [
  "Your selfie did not match your ID photo. Please retake it in good light.",
  "Your document was blurry. Please upload a clearer photo.",
  "The name on your ID doesn’t match your profile.",
  "This document type is not accepted.",
] as const;
