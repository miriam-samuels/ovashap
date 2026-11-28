export type ApiCustomerStatus = "PENDING" | "APPROVED" | "REJECTED" | "SUSPENDED";

export interface ApiBalance {
  asset: string;
  network: string;
  bucket: string;
  units: string;
  decimals: number | null;
}

export interface ApiPayoutTotal {
  currency: string;
  minorUnits: string;
}

export interface ApiCustomer {
  id: string;
  firstName: string | null;
  lastName: string | null;
  email: string;
  phone: string | null;
  status: ApiCustomerStatus;
  statusReason: string | null;
  statusChangedAt: string | null;
  createdAt: string;
  lastActiveAt: string | null;
  directoryFinance?: { completedSales: number; payouts: ApiPayoutTotal[]; balances: ApiBalance[] } | null;
}

export interface ApiCustomerPage {
  nodes: ApiCustomer[];
  hasNextPage: boolean;
  endCursor: string | null;
  totalCount: number;
  statusCounts: { status: string; count: number }[];
}

export interface ApiCustomerAccount {
  customer: ApiCustomer;
  completedSales: number;
  cryptoSold: { asset: string; network: string; decimals: number; units: string }[];
  payouts: ApiPayoutTotal[];
  balances: ApiBalance[];
  bankAccounts: { currency: string; bankName: string | null; accountLastFour: string | null }[];
}

export interface DirectoryFilter {
  first?: number;
  after?: string;
  search?: string;
  status?: ApiCustomerStatus;
}
