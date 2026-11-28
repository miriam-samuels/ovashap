export type ActivityRole = "Merchant" | "Admin" | "System";

export type ActivityEntry = {
  id: string;
  time: string;
  actor: string;
  org?: string;
  role: ActivityRole;
  action: string;
  target: string;
  change?: string;
  reason?: string;
  ip?: string;
  moneyMove?: boolean;
  days?: number;
};
