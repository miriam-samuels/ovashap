export type DashboardPeriod = "TODAY" | "DAYS_7" | "DAYS_30" | "ALL" | "CUSTOM";

export interface DashboardFilter {
  period: DashboardPeriod;
  from?: string;
  to?: string;
  currency?: string;
  asset?: string;
}

export interface ApiMetric {
  metric: string;
  asset: string;
  decimals: number;
  currentUnits: string;
  changeBasisPoints?: string | null;
}

export interface ApiDashboard {
  period: string;
  counts: { totalCustomers: string; activeCustomers: string; pendingCustomers: string; openChats: string };
  sales: {
    count: string;
    countChangeBasisPoints: string | null;
    usdMinorUnits: string | null;
    valueChangeBasisPoints: string | null;
  };
  metrics: ApiMetric[];
  bucket: string;
  earnings: { count: string; usdMinorUnits: string | null };
  salesByCoin: { asset: string; decimals: number; units: string; usdMinorUnits: string | null }[];
  series: { bucket: string; customerSignups: string; metrics: ApiMetric[] }[];
  previousSeries: { bucket: string; metrics: ApiMetric[] }[];
}
