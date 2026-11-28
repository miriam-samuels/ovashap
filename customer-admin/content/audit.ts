export type AuditEntry = {
  id: string;
  who: string;
  role: string;
  what: string;
  detail: string;
  record: string;
  recordSub: string;
  when: string;
  before?: string;
  after?: string;
};

export const AUDIT_LOG: readonly AuditEntry[] = [
  {
    "id": "AU2611040912",
    "who": "Kemi Oladipo",
    "role": "Super Admin",
    "what": "Approved balance adjustment",
    "detail": "",
    "record": "#AJ2611040007",
    "recordSub": "Samson Adeyemi · CU-100482",
    "when": "Today, 11:46 AM",
    "before": "₦1,240,500.00",
    "after": "₦1,265,500.00"
  },
  {
    "id": "AU2611040905",
    "who": "Ifeoma Nwosu",
    "role": "Operations",
    "what": "Turned off Rand autopay",
    "detail": "FNB API errors",
    "record": "Autopay · Rand",
    "recordSub": "Setting",
    "when": "Today, 11:05 AM",
    "before": "On",
    "after": "Off"
  },
  {
    "id": "AU2611040890",
    "who": "Chidi Eze",
    "role": "Support",
    "what": "Revealed phone number",
    "detail": "Confirming identity",
    "record": "Samson Adeyemi",
    "recordSub": "CU-100482",
    "when": "Today, 10:52 AM"
  },
  {
    "id": "AU2611040887",
    "who": "Kemi Oladipo",
    "role": "Super Admin",
    "what": "Changed rate",
    "detail": "₦86.10 → ₦86.30",
    "record": "Naira → Rand",
    "recordSub": "Rate",
    "when": "Today, 10:51 AM",
    "before": "₦86.10",
    "after": "₦86.30"
  },
  {
    "id": "AU2611040871",
    "who": "Kemi Oladipo",
    "role": "Super Admin",
    "what": "Credited deposit",
    "detail": "Customer confirmed the sender",
    "record": "#DP2611041006",
    "recordSub": "Deposit",
    "when": "Today, 10:41 AM"
  },
  {
    "id": "AU2611020530",
    "who": "Ifeoma Nwosu",
    "role": "Operations",
    "what": "Froze account",
    "detail": "Suspected account takeover",
    "record": "Musa Ibrahim",
    "recordSub": "CU-100560",
    "when": "Nov 2, 11:30 AM"
  },
  {
    "id": "AU2611020402",
    "who": "Sipho Ndlovu",
    "role": "Finance",
    "what": "Signed in",
    "detail": "Lagos · Chrome on macOS",
    "record": "—",
    "recordSub": "Session",
    "when": "Nov 2, 7:55 AM"
  }
];

export const AUDIT_ACTIONS = ["All actions", "Approved", "Rejected", "Changed", "Froze", "Revealed", "Credited", "Signed in"] as const;

export const AUDIT_DATES = ["Any date", "Today", "Last 7 days"] as const;
