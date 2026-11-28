export const PROFILE = {
  name: "Kemi Oladipo",
  initials: "KO",
  email: "kemi.oladipo@ovashap.com",
  phone: "+234 803 410 2276",
  role: "Super Admin",
} as const;

export const NOTIFICATION_EVENTS = [
  "Payout waiting for my approval",
  "Deposit needs review",
  "Second approval requested from me",
  "Provider balance below threshold",
  "New chat message assigned to me",
  "Daily balance differences report",
  "New sign-in to my account",
] as const;

export const LOCKED_EVENT = "New sign-in to my account";

export type ProfileTab = "general" | "notifications" | "password";
