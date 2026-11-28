import type { Coin, Tone } from "@/types/dashboard";

export type TxType = "Sale" | "Deposit" | "Withdrawal";
export type TxStatus = "Completed" | "Credited" | "Processing" | "Confirming" | "Disputed" | "Failed";
export type Fiat = "NGN" | "ZAR";

export type TxEvent = {
  icon: "ok" | "earn" | "clock" | "wallet" | "vault" | "in" | "out" | "chat" | "fail" | "back";
  tone: Tone;
  title: string;
  body: string;
  time: string;
  internal?: boolean;
};

export type TxRow = { label: string; value: string; action?: "copy" | "open" };

export type MerchantTransaction = {
  id: string;
  key?: string;
  customerId: string;
  customer: string;
  customerEmail?: string;
  type: TxType;
  coin: Coin;
  network: string;
  crypto: string;
  fiat: string | null;
  rate: string | null;
  currency: Fiat | null;
  sale?: { amount: number; rate: number; base: number };
  status: TxStatus;
  settledStatus?: TxStatus;
  date: string;
  at: string;
  on: Date;
  detail: TxDetail;
};

export type TxDetail = {
  title: string;
  amount: string;
  tiles: readonly [string, string][];
  margin?: { label: string; amount: string; rows: readonly [string, string][] };
  payout?: { bank: string; last4: string; holder: string; reference: string | null };
  onChain?: readonly TxRow[];
  chat?: { id?: string; status: "Open" | "Escalated" | "Resolved"; from: string; message: string };
  timeline: readonly TxEvent[];
};
