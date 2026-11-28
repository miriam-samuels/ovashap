"use client";

import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable } from "@/components/ui/filtered-table";
import { useWalletTradeRates } from "@/api/rates/rates";
import { pairName, type WalletTradeRate } from "@/content/rates";
import { isFiat, rateText } from "@/content/wallet-actions";
import { CURRENCY_SYMBOL } from "@/lib/format";
import type { WalletId } from "@/types/dashboard";

function PairMark({ id }: { id: WalletId }) {
  if (!isFiat(id)) return <CoinIcon coin={id} size="md" />;
  return (
    <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary-mute text-label-sm font-semibold text-secondary-dark">
      {CURRENCY_SYMBOL[id]}
    </span>
  );
}

const name = (row: WalletTradeRate) => pairName({ coin: row.from, fiat: row.to });
const rate = (row: WalletTradeRate) => rateText(row.rate, row.to);

export function WalletTradeRatesTable() {
  const { data: rows = [], error } = useWalletTradeRates();
  if (error) return <p className="text-paragraph-sm text-error-base">{error.message}</p>;
  return (
    <FilteredTable
      label="Wallet trade rates"
      rows={rows}
      rowKey={name}
      rowClassName="py-4"
      itemClassName="py-3.5"
      columns={[
        {
          key: "pair",
          header: "Pair",
          width: "fill",
          cell: (row) => (
            <span className="flex min-w-0 items-center gap-3">
              <PairMark id={row.from} />
              <span className="truncate text-label-md font-semibold text-text-strong">{name(row)}</span>
            </span>
          ),
        },
        { key: "rate", header: "Wallet trade rate", width: 44, cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{rate(row)}</span> },
        { key: "used", header: "Used for", width: 50, cell: (row) => <span className="truncate text-label-sm font-semibold text-text-sub">{row.usedFor}</span> },
        {
          key: "updated",
          header: "Last updated",
          width: 30,
          align: "right",
          cell: (row) => <span className="truncate text-label-sm font-medium text-text-sub">{row.updated}</span>,
        },
      ]}
      renderItem={(row) => (
        <>
          <PairMark id={row.from} />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label-md font-semibold text-text-strong">{name(row)}</span>
            <span className="truncate text-caption-md text-text-soft">
              {row.usedFor} · {row.updated}
            </span>
          </span>
          <span className="shrink-0 text-label-md font-semibold text-text-strong">{rate(row)}</span>
        </>
      )}
    />
  );
}
