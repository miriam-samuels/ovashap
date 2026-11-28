export const REPORT_PERIODS = [
  { value: "4w", label: "Last 4 weeks" },
  { value: "12w", label: "Last 12 weeks" },
  { value: "year", label: "This year" },
] as const;

export const REPORT_KPIS = [
  { label: "Revenue (fees + margin)", value: "₦121.3m", dot: "success" },
  { label: "Volume sent", value: "₦8.42bn · R 41.6m", dot: "total" },
  { label: "New customers", value: "3,940", dot: "success" },
  { label: "Payout success", value: "98.6%", dot: "pending" },
] as const;

export const WEEKS = ["Wk 1", "Wk 2", "Wk 3", "Wk 4", "Wk 5", "Wk 6", "Wk 7", "Wk 8", "Wk 9", "Wk 10", "Wk 11", "Wk 12"] as const;

export const REVENUE = { current: [6.2, 7.8, 8.4, 7.1, 9.5, 10.2, 8.8, 11.4, 12.6, 10.9, 13.8, 14.6], previous: [5.1, 6, 6.9, 6.2, 7.4, 8.1, 7.6, 8.9, 9.8, 9.1, 10.4, 11.2], change: "+30% vs last period" };

export const GROWTH = { current: [210, 240, 260, 230, 300, 320, 290, 350, 370, 390, 360, 410], previous: [150, 170, 190, 180, 200, 210, 220, 240, 250, 260, 270, 280], change: "+46% vs last period" };

export const TOP_TEAM = [
  ["Ifeoma Nwosu", "Operations", 1284, "ifeoma@ovashap.com", "4 min"],
  ["Chidi Eze", "Support", 1102, "chidi@ovashap.com", "5 min"],
  ["Sipho Ndlovu", "Finance", 876, "sipho@ovashap.com", "7 min"],
  ["Bola Akande", "Support", 742, "bola@ovashap.com", "6 min"],
  ["Kemi Oladipo", "Super Admin", 511, "kemi@ovashap.com", "9 min"],
  ["Zainab Musa", "Operations", 0, "zainab@ovashap.com", "—"],
] as const;

export const TOP_CUSTOMERS = [
  ["Okeke Ventures", "CU-100533", "Nigeria", 318, "₦412,800,000.00"],
  ["Samson Adeyemi", "CU-100482", "Nigeria", 48, "₦96,300,000.00"],
  ["Lerato Mokoena", "CU-100517", "South Africa", 37, "₦74,150,000.00"],
  ["Aisha Bello", "CU-100640", "Nigeria", 29, "₦61,020,000.00"],
  ["Peter Dlamini", "CU-100377", "South Africa", 41, "₦58,470,000.00"],
  ["Ngozi Okeke", "CU-100533", "Nigeria", 22, "₦44,900,000.00"],
  ["Thandi Nkosi", "CU-100601", "South Africa", 3, "₦2,150,000.00"],
] as const;

export const VOLUME_BY_ROUTE = [
  ["Naira → Rand", 46],
  ["Rand → Naira", 21],
  ["USDT → Naira", 18],
  ["Naira → USDT", 9],
  ["Rand → USDT", 6],
] as const;

export const TRANSACTIONS_BY_TYPE = [
  ["Payouts", 54],
  ["Deposits", 28],
  ["Conversions", 12],
  ["Withdrawals", 6],
] as const;

export const CUSTOMERS_BY_COUNTRY = [
  ["Nigeria", 68],
  ["South Africa", 32],
] as const;

export const EXPORT_REPORTS = ["Transactions", "Customers", "Team activity"] as const;
export const EXPORT_FORMATS = ["CSV", "Excel (.xlsx)", "PDF"] as const;
