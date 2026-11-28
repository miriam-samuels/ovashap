"use client";

import { shortId } from "@/lib/short-id";
import { CaretRight, Coins } from "@phosphor-icons/react";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { CoinIcon } from "@/components/ui/coin-icon";
import { EmptyState } from "@/components/ui/empty-state";
import { FilteredTable } from "@/components/ui/filtered-table";
import { IconTile } from "@/components/ui/icon-tile";
import { Modal } from "@/components/ui/modal";
import { EARNING_COPY, type EarningSale } from "@/content/earnings";
import { walletAmount } from "@/content/wallets";
import { COIN_OPTIONS } from "@/lib/table-filters";
import { formatMoney } from "@/lib/format";

const margin = (sale: EarningSale) => walletAmount(sale.currency, sale.margin, { signed: true });

export function MarginTable({ sales, empty, onOpen }: { sales: readonly EarningSale[]; empty: boolean; onOpen: (sale: EarningSale) => void }) {
  if (empty) {
    return (
      <Card radius="2xl" className="p-6">
        <CardHeading title="Margin per sale" description="Completed sales in the period" />
        <EmptyState size="xl" art={<IconTile icon={Coins} tone="primary" size="xl" />} title={EARNING_COPY.empty.title}>
          {EARNING_COPY.empty.body}
        </EmptyState>
      </Card>
    );
  }
  return (
    <FilteredTable
      label="Margin per sale"
      header={<CardHeading title="Margin per sale" description="Completed sales in the period" />}
      headerPlacement="toolbar"
      rows={sales}
      rowKey={(sale) => sale.id}
      onRowClick={onOpen}
      pageSize={10}
      rowClassName="py-3.5"
      phoneFilters="chips"
      itemClassName="py-3.5"
      filters={[{ key: "coin", label: "Coin", chipPrefix: "Coin", options: COIN_OPTIONS, match: (sale, v) => sale.coin === v }]}
      search={{ placeholder: "Search sale ID or customer", width: "lg", match: (sale, q) => `${sale.id} ${sale.customer}`.toLowerCase().includes(q) }}
      emptyText="No sales match. Try a different search or clear your filters."
      columns={[
        { key: "date", header: "Date", width: 36, cell: (sale) => <span className="truncate text-label-sm font-medium text-text-sub">{sale.date}</span> },
        { key: "id", header: "Sale ID", width: 28, cell: (sale) => <span className="text-label-sm font-semibold text-primary-base">{shortId(sale.id)}</span> },
        { key: "customer", header: "Customer", width: "fill", cell: (sale) => <span className="truncate text-label-sm font-medium text-text-strong">{sale.customer}</span> },
        {
          key: "crypto",
          header: "Crypto amount",
          width: 45,
          cell: (sale) => (
            <span className="flex min-w-0 items-center gap-2.5">
              <CoinIcon coin={sale.coin} size="sm" />
              <span className="truncate text-label-sm font-semibold text-text-strong">{sale.crypto}</span>
            </span>
          ),
        },
        {
          key: "margin",
          header: "Margin",
          width: 35,
          align: "right",
          cell: (sale) => <span className="text-label-sm font-semibold text-success-dark">{margin(sale)}</span>,
        },
        { key: "open", header: "", width: 6, align: "right", cell: () => <CaretRight aria-hidden className="size-4 text-text-soft" /> },
      ]}
      renderItem={(sale) => (
        <>
          <CoinIcon coin={sale.coin} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="truncate text-label-md font-medium text-text-strong">{sale.date}</span>
            <span className="truncate text-caption-md text-text-soft">
              {sale.id} · {sale.customer} · {sale.crypto}
            </span>
          </span>
          <span className="shrink-0 text-label-md font-semibold text-success-dark">{margin(sale)}</span>
        </>
      )}
    />
  );
}

function Line({ label, children, strong = false }: { label: string; children: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <dt className="text-paragraph-sm text-text-sub">{label}</dt>
      <dd className={strong ? "text-label-md font-semibold text-success-dark" : "text-label-sm font-semibold text-text-strong"}>{children}</dd>
    </div>
  );
}

export function EarningDetail({ sale, onClose }: { sale: EarningSale | null; onClose: () => void }) {
  const perCoin = sale ? sale.base - sale.rate : 0;
  return (
    <Modal
      open={sale !== null}
      onOpenChange={(open) => (open ? null : onClose())}
      size="xs"
      gap="lg"
      title="Earning detail"
      footer={
        <Button hierarchy="muted" size="lg" onClick={onClose}>
          Close
        </Button>
      }
    >
      {sale ? (
        <>
          <div className="flex flex-col gap-1 rounded-2xl bg-primary-base p-5">
            <span className="text-label-sm font-semibold text-opacity-white-8">Margin earned</span>
            <span className="text-heading-lg font-semibold text-text-inverse">{walletAmount(sale.currency, sale.margin)}</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-bg-surface p-3.5">
            <Avatar name={sale.customer} tone="primary" size="md" />
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="text-label-sm font-semibold text-text-strong">
                {sale.id} · {sale.customer}
              </span>
              <span className="truncate text-caption-md text-text-soft">Sale · {sale.date}</span>
            </div>
            <Badge tone="success">Completed</Badge>
          </div>
          <dl className="flex flex-col gap-3">
            <Line label="Crypto amount">{sale.crypto}</Line>
            <Line label="Base rate at the time">{formatMoney(sale.currency, sale.base)}</Line>
            <Line label="Your rate at the time">{formatMoney(sale.currency, sale.rate)}</Line>
            <div aria-hidden className="h-px bg-bg-layer" />
            <Line label={`${sale.amount.toLocaleString("en-US")} × ${formatMoney(sale.currency, perCoin)}`} strong>
              {walletAmount(sale.currency, sale.margin)}
            </Line>
          </dl>
        </>
      ) : null}
    </Modal>
  );
}
