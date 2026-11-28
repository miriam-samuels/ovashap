export type Role = "super" | "operations" | "support" | "finance";

export const ROLE_LABELS: Record<Role, string> = {
  super: "Super Admin",
  operations: "Operations",
  support: "Support",
  finance: "Finance",
};

export type TeamMember = {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: "Active" | "Invited" | "Deactivated";
  twoStep: boolean;
  lastActive: string;
  online?: string;
};

export const TEAM: readonly TeamMember[] = [
  {
    "id": "m1",
    "name": "Kemi Oladipo",
    "email": "kemi@ovashap.com",
    "role": "super",
    "status": "Active",
    "twoStep": true,
    "lastActive": "Today, 9:00 AM",
    "online": "Online"
  },
  {
    "id": "m2",
    "name": "Ifeoma Nwosu",
    "email": "ifeoma@ovashap.com",
    "role": "operations",
    "status": "Active",
    "twoStep": true,
    "lastActive": "Today, 8:41 AM",
    "online": "Last online: 2 mins ago"
  },
  {
    "id": "m3",
    "name": "Chidi Eze",
    "email": "chidi@ovashap.com",
    "role": "support",
    "status": "Active",
    "twoStep": true,
    "lastActive": "Today, 8:12 AM",
    "online": "Online"
  },
  {
    "id": "m4",
    "name": "Bola Akande",
    "email": "bola@ovashap.com",
    "role": "support",
    "status": "Active",
    "twoStep": false,
    "lastActive": "Yesterday, 7:30 PM",
    "online": "Online"
  },
  {
    "id": "m5",
    "name": "Sipho Ndlovu",
    "email": "sipho@ovashap.com",
    "role": "finance",
    "status": "Active",
    "twoStep": true,
    "lastActive": "Today, 7:55 AM",
    "online": "Last online: 1 hr ago"
  },
  {
    "id": "m6",
    "name": "Zainab Musa",
    "email": "zainab@ovashap.com",
    "role": "operations",
    "status": "Invited",
    "twoStep": false,
    "lastActive": "Invite sent Nov 3, 4:10 PM"
  },
  {
    "id": "m7",
    "name": "Tunde Bakare",
    "email": "tunde@ovashap.com",
    "role": "operations",
    "status": "Deactivated",
    "twoStep": true,
    "lastActive": "Oct 12, 5:02 PM"
  }
];

export function presenceOf(name: string): string {
  return TEAM.find((member) => member.name === name)?.online ?? "—";
}

export const ROLES: readonly Role[] = ["super", "operations", "support", "finance"];

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  super: "Everything, including team, money settings and second approvals.",
  operations: "Approvals, deposits, manual payouts, customers, KYC and chats.",
  support: "Customers (masked) and chats. Views transactions and the dashboard.",
  finance: "Rates & fees, provider balances, rebalancing and reports. Views transactions.",
};

type Access = "full" | "view" | null;
const all = (s: Access, o: Access, su: Access, f: Access): Record<Role, Access> => ({ super: s, operations: o, support: su, finance: f });

export const PERMISSION_GROUPS: readonly { group: string; rows: readonly { label: string; access: Record<Role, Access> }[] }[] = [
  {
    group: "Money movement",
    rows: [
      { label: "Dashboard", access: all("full", "full", "view", "view") },
      { label: "Transactions", access: all("full", "full", "view", "view") },
      { label: "Approve or reject payouts", access: all("full", "full", null, null) },
      { label: "Re-assign payouts, mark disputed", access: all("full", "full", null, null) },
      { label: "Deposits review (credit / return)", access: all("full", "full", null, null) },
      { label: "Manual payouts (send by hand)", access: all("full", "full", null, null) },
    ],
  },
  {
    group: "Customers",
    rows: [
      { label: "View customers (masked data)", access: all("full", "full", "full", null) },
      { label: "Reveal masked data (with reason)", access: all("full", "full", null, null) },
      { label: "Freeze / unfreeze accounts", access: all("full", "full", null, null) },
      { label: "Adjust balances (needs 2nd approval)", access: all("full", null, null, null) },
      { label: "KYC verification", access: all("full", "full", null, null) },
    ],
  },
  {
    group: "Money settings",
    rows: [
      { label: "Rates & fees (big changes need 2nd approval)", access: all("full", null, null, "full") },
      { label: "Limits & review thresholds", access: all("full", null, null, null) },
      { label: "Autopay switches", access: all("full", null, null, null) },
      { label: "Provider balances & rebalancing", access: all("full", null, null, "full") },
    ],
  },
  {
    group: "Administration",
    rows: [
      { label: "Team & roles", access: all("full", null, null, null) },
      { label: "Second approvals (approve others’ requests)", access: all("full", null, null, null) },
      { label: "Reports & exports", access: all("full", null, null, "full") },
      { label: "Audit log", access: all("full", null, null, null) },
      { label: "Chats with customers", access: all("full", "full", "full", null) },
    ],
  },
];

export const DEACTIVATE_REASONS = ["Left the company", "Moved to another team", "Security concern", "Other (explain in the note)"] as const;

export const initialsOf = (name: string) =>
  name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
