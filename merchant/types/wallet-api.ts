export type MoneySource = "WALLET" | "EARNINGS";

export interface ApiRoute {
  asset: string;
  network: string;
  decimals: number;
  minimumDepositUnits: string;
  minimumWithdrawalUnits: string;
  depositsEnabled: boolean;
  tradingEnabled: boolean;
  withdrawalsEnabled: boolean;
}

export interface ApiWalletBalances {
  walletLedgerBalances: { asset: string; network: string; bucket: string; units: string }[];
  walletRouteRules: ApiRoute[];
}

export interface ApiLedgerEntry {
  id: string;
  journalId: string;
  reference: string | null;
  kind: string;
  asset: string;
  network: string;
  bucket: string;
  units: string;
  createdAt: string;
}

export interface CryptoAddress {
  id: string;
  asset: string;
  network: string;
  address: string;
  status: string;
  simulated: boolean;
  funding: { decimals: number; minimumDepositUnits: string } | null;
}

export interface FiatFundingAccount {
  id: string;
  currency: string;
  status: string;
  bankName: string | null;
  accountNumber: string | null;
  accountName: string | null;
  branchCode: string | null;
  simulated: boolean;
}

export interface RecentBank {
  bankCode: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string | null;
  accountType: string | null;
  lastUsedAt: string;
}

export interface CryptoQuote {
  id: string;
  asset: string;
  network: string;
  destination: string;
  grossUnits: string;
  feeUnits: string;
  netUnits: string;
  simulated: boolean;
  expiresAt: string;
}

export interface FiatQuote {
  id: string;
  currency: string;
  source: string;
  grossMinorUnits: string;
  feeMinorUnits: string;
  netMinorUnits: string;
  bankName: string | null;
  accountNumber: string;
  accountName: string | null;
  verification: string | null;
  simulated: boolean;
  expiresAt: string;
}

export interface TradeQuote {
  id: string;
  source: string;
  fromAsset: string;
  toAsset: string;
  fromUnits: string;
  toUnits: string;
  fromDecimals: number;
  toDecimals: number;
  simulated: boolean;
}
