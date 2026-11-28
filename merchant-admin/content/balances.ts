import type { Coin, Fiat } from "@/types/dashboard";

export const PROVIDERS: readonly Fiat[] = ["NGN", "ZAR"];

export const providerSlug = (currency: Fiat) => currency.toLowerCase() as Lowercase<Fiat>;

export function providerFromSlug(slug: string): Fiat | undefined {
  return PROVIDERS.find((currency) => providerSlug(currency) === slug);
}

export type CryptoWallet = {
  id: string;
  coin: Coin;
  network: string;
  apiNetwork: string;
  decimals: number;
  units: string;
  amount: number;
  activity: string;
};

export const NETWORK_LABEL: Record<string, string> = { Tron: "Tron (TRC-20)", "BNB Chain": "BNB Chain (BEP-20)", Ethereum: "Ethereum (ERC-20)" };

export const COIN_DECIMALS: Record<Coin, number> = { USDT: 2, USDC: 2, BTC: 4, ETH: 3 };

export type ProviderMovementType = "Customer payout" | "Adjustment +" | "Adjustment −" | "Merchant withdrawal" | "Payout returned";

export type ProviderMovement = {
  id: string;
  date: string;
  type: ProviderMovementType;
  amount: string;
  credit: boolean;
  balanceAfter: string;
  details: string;
  reference: string;
  source: "Admin" | "System";
  inRange: boolean;
};

export const ADJUST_TYPES = ["Add funds", "Reduce funds"] as const;
export type AdjustType = (typeof ADJUST_TYPES)[number];

export const BALANCE_COPY = {
  note: "Provider balances are the Naira and Rand float used to pay customers. Log money moved outside the platform as an adjustment, always with a reason. Crypto balances are Ovashap’s main wallets.",
  adjust: {
    description: "Log money moved outside the platform. It’s added to this balance’s history and the activity log.",
    reasonHint: "Required. Shown in the balance history and activity log.",
    reasonPlaceholder: {
      "Add funds": "Funded from the Ovashap FNB operating account to clear the low balance.",
      "Reduce funds": "Moved to the Providus settlement account for the weekly payout run.",
    } satisfies Record<AdjustType, string>,
    referencePlaceholder: { NGN: "PRV-1411-0021", ZAR: "FNB-1411-0007" } satisfies Record<Fiat, string>,
  },
  swap: "Swap between Ovashap’s main wallets at the wallet trade rate.",
  withdraw: "Send from Ovashap’s main wallet to an external address.",
  addressPlaceholder: "TQ7kX2mR9pV4sL8dW3fH5jN1cB6eA0u9xLm",
} as const;

const fixed = (value: number, decimals: number) =>
  value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

const SYMBOL: Record<Fiat, string> = { NGN: "₦", ZAR: "R" };

export function formatProvider(currency: Fiat, value: number) {
  return `${SYMBOL[currency]}${fixed(value, 2)}`;
}

export function coinNumber(coin: Coin, value: number) {
  return fixed(value, COIN_DECIMALS[coin]);
}

export function formatCoin(coin: Coin, value: number) {
  return `${coinNumber(coin, value)} ${coin}`;
}

