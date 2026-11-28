import type { Coin, Fiat } from "@/types/dashboard";

export const RECON_STATUSES = ["Balanced", "Needs explanation", "Explained"] as const;
export type ReconStatus = (typeof RECON_STATUSES)[number];

export type ReconRow = {
  id?: string;
  day: string;
  key: Fiat | Coin;
  network?: string;
  expected: string;
  actual: string;
  difference: string;
  status: ReconStatus;
  inRange: boolean;
};

export function reconSlug(row: Pick<ReconRow, "day" | "key" | "network">) {
  return `${row.day}-${row.key}${row.network ? `-${row.network}` : ""}`.toLowerCase().replace(/ /g, "-");
}

export const reconTitle = (row: Pick<ReconRow, "day" | "key">) => `${row.day} · ${row.key}`;

export const RECON_NOTE =
  "Each day closes at 11:59 PM WAT. Fiat: provider balance vs opening balance − payouts + funding. Crypto: main wallet + unswept addresses vs all user wallets + your own inventory.";

export const CAUSES = ["Provider fees", "Network fees", "Timing difference", "Manual adjustment", "Other"] as const;
export type Cause = (typeof CAUSES)[number];

export type Figure = { label: string; value: string; caption?: string };

export type Explanation = {
  cause: Cause;
  text: string;
  file?: { name: string; meta: string;  path?: string };
  by: string;
  at: string;
};

export type UnmatchedLine = { id: string; time: string; ref: string; description: string; amount: string; source: "Provider" | "Ledger" };

export type DayDetail = {
  slug: string;
  kind: "fiat" | "crypto";
  figures: readonly Figure[];
  difference: Figure;
  lines: { title: string; description: string; refHeader: string; filterLabel: string; filterValue: string; rows: readonly UnmatchedLine[] };
  linesTotal?: string;
  explanation?: Explanation;
  example: string;
  attachmentHint: string;
  flaggedAt: string;
};

