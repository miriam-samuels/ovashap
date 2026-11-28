import type { AvatarTone } from "@/components/ui/avatar";
import type { Coin } from "@/types/dashboard";

export const CUSTOMER_STATUSES = ["Approved", "Pending", "Suspended", "Rejected"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export type CustomerWallet = { coin: Coin; network: string; amount: string };

export type PayoutAccount = { bank: string; last4: string };

export type Customer = {
  id: string;
  name: string;
  tone: AvatarTone;
  email: string;
  phone: string;
  merchantId: string;
  merchantName: string;
  status: CustomerStatus;
  signedUp: string;
  signedUpOn: string;
  signedUpDaysAgo: number;
  walletSummary: string | null;
  wallets: readonly CustomerWallet[];
  soldNgn: string;
  soldZar: string;
  cryptoSold: string;
  sales: number;
  payoutAccounts: Readonly<Record<"NGN" | "ZAR", PayoutAccount | null>>;
  transactionCount?: number;
  chatCount?: number;
};

export type CustomerTransaction = {
  id: string;
  type: "Sale" | "Deposit" | "Withdrawal";
  coin: Coin;
  network: string;
  amount: string;
  crypto: string | null;
  status: "Completed" | "Credited" | "Processing" | "Confirming" | "Unsupported" | "Failed" | "Disputed";
  date: string;
  inRange: boolean;
};

export type CustomerChat = {
  id: string;
  transaction: string;
  summary: string;
  lastMessage: string;
  time: string;
  status: "Escalated" | "Open" | "Resolved";
};
