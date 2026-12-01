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

export const INSTALL_APP = {
  title: "Install app",
  description: (name: string) => `Add ${name} to your home screen`,
  sheetTitle: (name: string) => `Install ${name}`,
  sheetDescription: "It opens full screen, like any other app, and works on a slow connection.",
  done: "Got it",
  steps: {
    ios: [
      { icon: "share", text: "Tap the Share button in Safari’s toolbar." },
      { icon: "add", text: "Scroll down and choose Add to Home Screen." },
      { icon: "check", text: "Tap Add. The app appears on your home screen." },
    ],
    manual: [
      { icon: "menu", text: "Open your browser’s menu." },
      { icon: "add", text: "Choose Install app or Add to Home screen." },
      { icon: "check", text: "Confirm. The app appears on your home screen." },
    ],
  },
} as const;
