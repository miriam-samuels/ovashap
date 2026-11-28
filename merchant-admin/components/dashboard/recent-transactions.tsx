import { ArrowRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import { LEDGER_STATUS_TONE } from "@/content/transactions";
import type { LedgerTransaction } from "@/types/transaction";

type Row = Pick<LedgerTransaction, "id" | "merchant" | "doneBy" | "type" | "coin" | "network" | "crypto" | "paidTo" | "status">;

const STATUS_TONE = LEDGER_STATUS_TONE;

const COLUMNS = cn(
  "grid-cols-[--spacing(20)_--spacing(32)_minmax(0,1fr)_--spacing(30)_--spacing(26)_--spacing(26)]",
  "@5xl:grid-cols-[--spacing(20)_--spacing(32)_minmax(0,1fr)_--spacing(22)_--spacing(30)_--spacing(26)_--spacing(32)_--spacing(26)]",
);

const WIDE_ONLY = "hidden @5xl:block";

const HEADERS = [
  { label: "ID" },
  { label: "MERCHANT" },
  { label: "DONE BY" },
  { label: "TYPE", wideOnly: true },
  { label: "COIN" },
  { label: "CRYPTO", end: true },
  { label: "PAID TO", end: true, wideOnly: true },
  { label: "STATUS", end: true },
] as const;

export function RecentTransactionsCard({
  title,
  description,
  transactions,
}: {
  title: string;
  description: string;
  transactions: readonly Row[];
}) {
  return (
    <Card className="gap-2 p-2">
      <div className="flex items-center gap-4 pt-4 pr-2 pl-4">
        <CardHeading
          title={title}
          description={description}
          className="flex-1"
        />
        <Button asChild hierarchy="tertiary" size="sm" trailingIcon={ArrowRight}>
          <Link href={ROUTES.transactions}>View all</Link>
        </Button>
      </div>

      <TransactionTable transactions={transactions} />
      <TransactionList transactions={transactions} />
    </Card>
  );
}

function TransactionTable({ transactions }: { transactions: readonly Row[] }) {
  return (
    <div role="table" aria-label="Transactions" className="hidden @4xl:block">
      <div role="rowgroup">
        <div
          role="row"
          className={cn("grid items-center gap-4 rounded-lg bg-bg-surface px-4 py-3", COLUMNS)}
        >
          {HEADERS.map((header) => (
            <span
              key={header.label}
              role="columnheader"
              className={cn(
                "truncate text-label-xs font-semibold text-text-soft",
                "end" in header && "text-right",
                "wideOnly" in header && WIDE_ONLY,
              )}
            >
              {header.label}
            </span>
          ))}
        </div>
      </div>

      <div role="rowgroup" className="divide-y divide-stroke-soft">
        {transactions.map((tx) => (
          <div
            key={tx.id}
            role="row"
            className={cn("grid items-center gap-4 px-4 py-3.5", COLUMNS)}
          >
            <span role="cell" className="truncate text-label-sm font-semibold text-text-strong">
              {tx.id}
            </span>
            <span role="cell" className="truncate text-label-sm font-medium text-text-strong">
              {tx.merchant}
            </span>
            <span role="cell" className="min-w-0">
              {tx.doneBy ? (
                <span className="block truncate text-label-sm font-medium text-text-strong">
                  {tx.doneBy}
                </span>
              ) : (
                <Badge tone="primary" size="sm">
                  Merchant
                </Badge>
              )}
            </span>
            <span role="cell" className={cn("truncate text-label-sm text-text-sub", WIDE_ONLY)}>
              {tx.type}
            </span>
            <span role="cell" className="flex min-w-0 items-center gap-2">
              <CoinIcon coin={tx.coin} />
              <span className="flex min-w-0 flex-col">
                <span className="text-label-sm font-semibold text-text-strong">{tx.coin}</span>
                <span className="truncate text-caption-md text-text-soft">{tx.network}</span>
              </span>
            </span>
            <span
              role="cell"
              className="truncate text-right text-label-sm font-semibold text-text-strong"
            >
              {tx.crypto}
            </span>
            <span
              role="cell"
              className={cn(
                "truncate text-right text-label-sm font-semibold",
                tx.paidTo ? "text-text-strong" : "text-text-soft",
                WIDE_ONLY,
              )}
            >
              {tx.paidTo ?? "—"}
            </span>
            <span role="cell" className="flex justify-end">
              <Badge tone={STATUS_TONE[tx.status]} size="sm">
                {tx.status}
              </Badge>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function summary(tx: Row) {
  return tx.doneBy
    ? `${tx.merchant} · ${tx.doneBy} · ${tx.type}`
    : `${tx.merchant} · ${tx.type} · ${tx.coin}`;
}

function TransactionList({ transactions }: { transactions: readonly Row[] }) {
  return (
    <ul aria-label="Transactions" className="divide-y divide-stroke-soft @4xl:hidden">
      {transactions.map((tx) => (
        <li key={tx.id} className="box-content flex min-h-25 items-center gap-3">
          <CoinIcon coin={tx.coin} />
          <div className="flex min-w-0 flex-1 flex-col">
            <span className="text-label-lg font-semibold text-text-strong">{tx.id}</span>
            <span className="text-label-sm text-text-sub">{summary(tx)}</span>
          </div>
          <div className="flex shrink-0 flex-col items-end gap-0.5">
            <span className="text-label-lg font-semibold text-text-strong">
              {tx.crypto}
            </span>
            <Badge tone={STATUS_TONE[tx.status]} size="sm">
              {tx.status}
            </Badge>
          </div>
        </li>
      ))}
    </ul>
  );
}
