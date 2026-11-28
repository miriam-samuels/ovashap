export interface ApiActivity {
  key: string;
  id: string;
  domain: string;
  customerId: string | null;
  customerName: string | null;
  customerEmail: string | null;
  financialStatus: string;
  isDisputed: boolean;
  chatId: string | null;
  chatStatus: string | null;
  createdAt: string;
  asset: string;
  network: string;
  decimals: number | null;
  amountUnits: string;
  toAsset: string | null;
  toDecimals: number | null;
  toUnits: string | null;
  feeUnits: string;
  customerRate: string | null;
  markupMinorUnits: string | null;
  earnedMarkupMinorUnits: string | null;
}

export interface ApiActivityDetail extends ApiActivity {
  address: string | null;
  transactionHash: string | null;
  bankName: string | null;
  accountMasked: string | null;
  accountName: string | null;
  bankReference: string | null;
  reference: string | null;
  confirmations: number | null;
  requiredConfirmations: number | null;
  baseMinorUnits: string | null;
  reason: string | null;
}

export interface ApiActivityPage {
  nodes: ApiActivity[];
  totalCount: string;
  hasMore: boolean;
  nextCursor: string | null;
}

export interface ApiTimelineEntry {
  id: string;
  at: string;
  title: string;
  visibility: string;
}

export interface ActivityFilter {
  scope?: "CUSTOMER" | "MERCHANT";
  customerId?: string;
  from?: string;
  to?: string;
}
