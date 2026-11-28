import type { Icon } from "@phosphor-icons/react";

export type Tone =
  | "neutral"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "error"
  | "info";

export type Coin = "BTC" | "ETH" | "USDT" | "USDC";

export type Fiat = "NGN" | "ZAR";

export type WalletId = Fiat | Coin;

export type Kpi = {
  id: string;
  label: string;
  value: string;
  icon: Icon;
  tone: Tone;
  wide?: boolean;
  caption?: string;
};

export type ProviderBalance = {
  id: string;
  title: string;
  amount: string;
  status: "healthy" | "low";
  alert: string;
};

export type WalletBalance = {
  id: string;
  coin: Coin;
  network: string;
  amount: string;
  status: "ok" | "low";
};

export type CoinShare = {
  coin: Coin;
  name: string;
  share: number;
  value: string;
  amount: string;
};

export type InflowSource = {
  id: string;
  label: string;
  total: string;
  items: readonly CoinShare[];
};

export type MerchantVolume = {
  id: string;
  name: string;
  initials: string;
  volume: number;
};

export type QueueItem = { id: string; title: string; meta: string; href: string };

export type Queue = {
  id: string;
  title: string;
  icon: Icon;
  tone: Tone;
  count: number;
  items: readonly QueueItem[];
  action: { label: string; href: string };
};

export type TransactionStatus =
  | "Completed"
  | "Processing"
  | "Confirming"
  | "Unsupported"
  | "Failed";

export type Transaction = {
  id: string;
  merchant: string;
  doneBy: string | null;
  type: "Sale" | "Sell" | "Deposit" | "Withdrawal";
  coin: Coin;
  network: string;
  crypto: string;
  paidTo: string | null;
  status: TransactionStatus;
};
