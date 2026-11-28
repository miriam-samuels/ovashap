import type { Fiat } from "@/types/dashboard";

export const PAYOUT_TOTAL_LABELS: Record<Fiat, string> = { NGN: "Naira payouts", ZAR: "Rand payouts" };

export const EMAIL_PREFS = [
  { key: "sales", label: "Sale updates", kinds: ["SALE_STATUS", "SALE_FAILED"] },
  { key: "deposits", label: "Deposits", kinds: ["DEPOSIT_STATUS"] },
  { key: "withdrawals", label: "Withdrawals", kinds: ["WITHDRAWAL_STATUS"] },
  { key: "chat", label: "Chat replies", kinds: ["CHAT_OPENED", "CHAT_MESSAGE"] },
  { key: "rates", label: "Rate changes", kinds: ["RATE_CHANGED"] },
] as const;
export type EmailPref = (typeof EMAIL_PREFS)[number]["key"];

export const EASY_PINS = ["1234", "0000", "1111", "4321", "2580"];
