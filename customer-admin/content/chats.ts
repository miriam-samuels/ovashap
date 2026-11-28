import type { TxStatus } from "@/content/transactions";

export const CHAT_AGENT = "Chidi Eze";

export type ChatMessage = { from: "customer" | "admin" | "system"; text: string; time: string; by?: string };

export type Chat = {
  id: string;
  customer: string;
  customerId: string;
  phone: string;
  kyc: string;
  ago: string;
  preview: string;
  ref?: string;
  assignee: string | null;
  tx?: { id: string; status: TxStatus; body: string };
  messages: ChatMessage[];
};

export const CHATS: readonly Chat[] = [
  {
    "id": "CH2611041120",
    "customer": "Samson Adeyemi",
    "customerId": "CU-100482",
    "phone": "+234 803 *** 4417",
    "kyc": "Verified",
    "ago": "2 min",
    "preview": "Has my money left? It’s been 2 hours",
    "ref": "#TX2611041102",
    "assignee": "Chidi Eze",
    "tx": {
      "id": "#TX2611041102",
      "status": "Processing",
      "body": "₦1,500,000.00 → R 17,420.00 to Thabo Molefe · FNB · manual queue"
    },
    "messages": [
      {
        "from": "customer",
        "text": "Hi, I sent ₦1,500,000.00 to Thabo this morning. Has my money left? It’s been 2 hours",
        "time": "11:20 AM"
      },
      {
        "from": "admin",
        "text": "Hi Samson, I’m Chidi from Ovashap. Let me check that for you.",
        "time": "11:22 AM",
        "by": "Chidi Eze"
      },
      {
        "from": "admin",
        "text": "Your payout is with our Rand partner. Rand payouts are being sent by hand right now, so it may take up to an hour longer. You don’t need to do anything.",
        "time": "11:24 AM",
        "by": "Chidi Eze"
      },
      {
        "from": "customer",
        "text": "Ok thanks. Will I get a message when it lands?",
        "time": "11:25 AM"
      }
    ]
  },
  {
    "id": "CH2611041530",
    "customer": "Lerato Mokoena",
    "customerId": "CU-100517",
    "phone": "+27 82 *** 3390",
    "kyc": "Verified",
    "ago": "14 min",
    "preview": "I sent R 5,000 but don’t see it",
    "ref": "#CL2611041530",
    "assignee": "Chidi Eze",
    "messages": [
      {
        "from": "customer",
        "text": "I sent R 5,000 but don’t see it",
        "time": "3:40 PM"
      }
    ]
  },
  {
    "id": "CH2611040955",
    "customer": "Musa Ibrahim",
    "customerId": "CU-100560",
    "phone": "+234 902 *** 7718",
    "kyc": "Frozen",
    "ago": "40 min",
    "preview": "Why is my account frozen?",
    "assignee": "Chidi Eze",
    "messages": [
      {
        "from": "customer",
        "text": "Why is my account frozen?",
        "time": "9:55 AM"
      }
    ]
  },
  {
    "id": "CH2611031740",
    "customer": "Aisha Bello",
    "customerId": "CU-100640",
    "phone": "+234 701 *** 1185",
    "kyc": "Verified",
    "ago": "1 h",
    "preview": "Thank you!",
    "ref": "#TX2611031740",
    "assignee": "Bola Akande",
    "messages": [
      {
        "from": "customer",
        "text": "My payout came through. Thank you!",
        "time": "5:40 PM"
      }
    ]
  },
  {
    "id": "CH2611041231",
    "customer": "Ngozi Okeke",
    "customerId": "CU-100533",
    "phone": "+234 816 *** 2201",
    "kyc": "Verified",
    "ago": "Just now",
    "preview": "Hello, I need help with a withdrawal",
    "assignee": null,
    "messages": [
      {
        "from": "customer",
        "text": "Hello, I need help with a withdrawal",
        "time": "12:31 PM"
      }
    ]
  },
  {
    "id": "CH2611041225",
    "customer": "Thandi Nkosi",
    "customerId": "CU-100601",
    "phone": "+27 71 *** 0912",
    "kyc": "Under review",
    "ago": "6 min",
    "preview": "My verification failed again",
    "assignee": null,
    "messages": [
      {
        "from": "customer",
        "text": "My verification failed again",
        "time": "12:25 PM"
      }
    ]
  }
] as Chat[];

export const CHAT_RESOLUTIONS = [
  "Payout delayed — customer informed",
  "Question answered",
  "Deposit found and credited",
  "Sent to Operations to investigate",
  "Customer stopped replying",
] as const;

export type Notification = { id: string; title: string; body: string; when: string; href: string; unread: boolean };

export const NOTIFICATIONS: readonly Notification[] = [
  { id: "n1", title: "FNB balance below alert level", body: "R 820,000.00 left · about 5 hours of Rand payouts.", when: "2 min ago", href: "/balances", unread: true },
  { id: "n2", title: "Second approval needed", body: "Ifeoma Nwosu asked to change Naira → Rand to ₦91.00.", when: "25 min ago", href: "/second-approvals", unread: true },
  { id: "n3", title: "Chat assigned to you", body: "Samson Adeyemi: “Has my money left?”", when: "40 min ago", href: "/chats", unread: true },
  { id: "n4", title: "12 payouts waiting for approval", body: "Oldest has waited 18 minutes.", when: "1 h ago", href: "/approvals", unread: false },
  { id: "n5", title: "Your export is ready", body: "Transactions, 01–31 Oct 2026 (CSV). Link expires in 24 h.", when: "Yesterday", href: "/reports", unread: false },
];
