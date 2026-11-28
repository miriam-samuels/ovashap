import type { AvatarTone } from "@/components/ui/avatar";
import type { Coin } from "@/types/dashboard";
import type { TxStatus } from "@/types/transaction";

export const CUSTOMER_STATUSES = ["Pending", "Approved", "Rejected", "Suspended"] as const;
export type CustomerStatus = (typeof CUSTOMER_STATUSES)[number];

export type CustomerWallet = { coin: Coin; network: string; amount: string };

export type PayoutAccount = { bank: string; last4: string };

export type Customer = {
  id: string;
  name: string;
  tone: AvatarTone;
  email: string;
  phone: string;
  status: CustomerStatus;
  signedUp: string;
  signedUpOn: string;
  signedUpDaysAgo: number;
  signedUpAgo?: string;
  lastActive: string;
  lastActiveDaysAgo: number;
  wallets: readonly CustomerWallet[];
  soldNgn: string;
  soldZar: string;
  cryptoSold: string;
  sales: number;
  payoutAccounts: Readonly<Record<"NGN" | "ZAR", PayoutAccount | null>>;
  transactionCount: number;
  chatCount: number;
  suspension?: { at: string; reason: string };
};

export type CustomerTransaction = {
  id: string;
  type: "Sale" | "Deposit" | "Withdrawal";
  coin: Coin;
  network: string;
  amount: string;
  crypto: string | null;
  status: TxStatus;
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
