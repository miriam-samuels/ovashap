"use client";

import { useState } from "react";
import { EditRateDrawer } from "@/components/rates/edit-rate-drawer";
import { PairCell, RateValue } from "@/components/rates/rate-parts";
import { useRates } from "@/components/rates/rates-store";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CoinIcon } from "@/components/ui/coin-icon";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Toast } from "@/components/ui/toast";
import { marginOf, marginText, pairName, pairRate, type RatePair } from "@/content/rates";
import { cn } from "@/lib/cn";
import { COIN_OPTIONS } from "@/lib/table-filters";

const ALL = { value: "all", label: "All" };
const option = (value: string) => ({ value, label: value });

const margin = (pair: RatePair) => marginOf(pair.base, pair.yours);

const caption = (pair: RatePair) =>
  pair.was
    ? `${pairRate(pair.fiat, pair.was.base)} · ${pairRate(pair.fiat, pair.was.yours)} · ${marginText(margin(pair))}`
    : `${pairRate(pair.fiat, pair.base)} · ${marginText(margin(pair))} · ${pair.updated}`;

export function MyRatesTable() {
  const { pairs, error, save } = useRates();
  const [editing, setEditing] = useState<RatePair | null>(null);
  const [saved, setSaved] = useState<string | null>(null);

  return (
    <>
      {error ? <p className="text-paragraph-sm text-error-base">{error}</p> : null}
      <FilteredTable
        label="My rates"
        rows={pairs}
        rowKey={(pair) => pair.id}
        onRowClick={setEditing}
        rowTint={(pair) => pair.was && "rounded-lg bg-warning-mute"}
        tintItems
        rowClassName="py-4"
        phoneFilters="chips"
        itemClassName="py-3.5"
        filters={[
          { key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (pair, v) => pair.coin === v },
          { key: "currency", label: "Currency", chipPrefix: "Currency", options: [ALL, option("NGN"), option("ZAR")], match: (pair, v) => pair.fiat === v },
        ]}
        search={{ placeholder: "Search pair", width: "md", match: (pair, q) => pairName(pair).toLowerCase().replace(/\s|→/g, "").includes(q.replace(/\s|→|->/g, "")) }}
        emptyText="No pairs match. Try a different search or clear your filters."
        columns={[
          {
            key: "pair",
            header: "Pair",
            width: "fill",
            cell: (pair) => (
              <PairCell coin={pair.coin} name={pairName(pair)}>
                {pair.was ? (
                  <Badge tone="warning" size="xs">
                    Changed
                  </Badge>
                ) : null}
              </PairCell>
            ),
          },
          {
            key: "base",
            header: "Base rate",
            width: 44,
            cell: (pair) => (
              <RateValue tone="quiet" value={pairRate(pair.fiat, pair.base)} was={pair.was && pairRate(pair.fiat, pair.was.base)} />
            ),
          },
          {
            key: "yours",
            header: "Your rate",
            width: 50,
            cell: (pair) => (
              <RateValue
                value={pairRate(pair.fiat, pair.yours)}
                was={pair.was && pairRate(pair.fiat, pair.was.yours)}
                note={margin(pair) === 0 ? "Using base rate (no margin)" : undefined}
                noteTone="warning"
              />
            ),
          },
          {
            key: "margin",
            header: "Margin",
            width: 22,
            align: "right",
            cell: (pair) => (
              <span className={cn("text-label-sm font-semibold", margin(pair) > 0 ? "text-success-dark" : "text-text-soft")}>{marginText(margin(pair))}</span>
            ),
          },
          {
            key: "updated",
            header: "Last updated",
            width: 30,
            align: "right",
            wideOnly: true,
            cell: (pair) => <span className="truncate text-label-sm font-medium text-text-sub">{pair.updated}</span>,
          },
          {
            key: "edit",
            header: "",
            width: 18,
            align: "right",
            cell: (pair) => (
              <Button size="sm" hierarchy={pair.was ? "primary" : "muted"} onClick={() => setEditing(pair)} aria-label={`Edit ${pairName(pair)}`}>
                Edit
              </Button>
            ),
          },
        ]}
        renderItem={(pair) => (
          <>
            <CoinIcon coin={pair.coin} size="md" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-md font-semibold text-text-strong">{pairName(pair)}</span>
              <span className="truncate text-caption-md text-text-soft">{caption(pair)}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end gap-0.5">
              <span className="text-label-md font-semibold text-text-strong">{pairRate(pair.fiat, pair.yours)}</span>
              {pair.was ? (
                <Badge tone="warning" size="xs">
                  Changed
                </Badge>
              ) : null}
            </span>
          </>
        )}
      />
      {editing ? (
        <EditRateDrawer
          key={editing.id}
          pair={editing}
          onClose={() => setEditing(null)}
          onSave={(yours) =>
            save(editing.id, yours)
              .then(() => setSaved(pairName(editing)))
              .catch(() => undefined)
              .finally(() => setEditing(null))
          }
        />
      ) : null}
      <Toast
        open={saved !== null}
        onOpenChange={(open) => (open ? null : setSaved(null))}
        title={`Rate saved for ${saved ?? ""}`}
        description={`Open quotes for ${saved ?? ""} were cancelled.`}
      />
    </>
  );
}
