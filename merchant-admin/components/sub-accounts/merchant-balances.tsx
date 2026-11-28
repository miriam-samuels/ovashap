"use client";

import { ArrowsLeftRight } from "@phosphor-icons/react";
import { useState } from "react";
import { useMerchantBalances } from "@/api/sub-accounts/sub-accounts";
import { PageAction } from "@/components/layout/page-action";
import { MoveMoney, type MoveTarget } from "@/components/sub-accounts/move-money";
import { SubAccountsHeader } from "@/components/sub-accounts/sub-accounts-header";
import { MerchantCell, MerchantMark } from "@/components/transactions/cells";
import { Button } from "@/components/ui/button";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { TableItem } from "@/components/ui/table-item";
import { WalletMark } from "@/components/ui/wallet-mark";
import { ROUTES } from "@/constants/routes";
import { formatBalance, type MerchantBalances, WALLET_IDS } from "@/content/sub-accounts";
import type { WalletId } from "@/types/dashboard";

const WIDTHS: Record<WalletId, number> = { NGN: 30, ZAR: 26, USDT: 24, USDC: 22, BTC: 18, ETH: 18 };
const WIDE_ONLY: ReadonlySet<WalletId> = new Set(["USDC", "ETH"]);

const cell = (row: MerchantBalances, id: WalletId) => {
  const value = row.balances[id];
  return value === undefined ? "—" : formatBalance(id, value);
};

function MoveButton({ onClick, block }: { onClick: () => void; block?: boolean }) {
  return (
    <Button hierarchy="muted" size="sm" leadingIcon={ArrowsLeftRight} block={block} className="relative z-1" onClick={onClick}>
      Move
    </Button>
  );
}

export function MerchantBalancesView() {
  const rows = useMerchantBalances();
  const [target, setTarget] = useState<MoveTarget | null>(null);

  return (
    <>
      <SubAccountsHeader
        action={
          <PageAction hierarchy="primary" leadingIcon={ArrowsLeftRight} disabled={rows.length === 0} onClick={() => rows[0] && setTarget({ merchant: rows[0].merchant })}>
            Move money
          </PageAction>
        }
      />
      <FilteredTable
        label="Merchant balances"
        rows={rows}
        rowKey={(row) => row.merchant}
        rowHref={(row) => (row.merchantId ? ROUTES.merchants.detail(row.merchantId, "sub-accounts") : undefined)}
        columns={[
          { key: "merchant", header: "Merchant", width: "fill", cell: (row) => <MerchantCell name={row.merchant} /> },
          ...WALLET_IDS.map((id) => ({
            key: id,
            header: (
              <span className="inline-flex items-center gap-1.5 align-top">
                <WalletMark id={id} size="xs" />
                {id}
              </span>
            ),
            width: WIDTHS[id],
            align: "right" as const,
            wideOnly: WIDE_ONLY.has(id),
            cell: (row: MerchantBalances) => <span className="truncate">{cell(row, id)}</span>,
          })),
          {
            key: "last",
            header: "Last movement",
            width: 28,
            align: "right",
            wideOnly: true,
            cell: (row) => <span className="text-text-sub">{row.lastMovement}</span>,
          },
          {
            key: "move",
            header: "",
            width: 22,
            align: "right",
            cell: (row) => <MoveButton onClick={() => setTarget({ merchant: row.merchant })} />,
          },
        ]}
        filters={[
          {
            key: "currency",
            label: "Currency",
            chipPrefix: "Currency",
            options: [
              { value: "all", label: "All" },
              { value: "NGN", label: "NGN" },
              { value: "ZAR", label: "ZAR" },
            ],
            match: (row, v) => row.balances[v as WalletId] !== undefined,
          },
        ]}
        search={{ placeholder: "Search merchant", match: (row, q) => row.merchant.toLowerCase().includes(q) }}
        renderItem={(row) => (
          <TableItem
            lead={<MerchantMark name={row.merchant} />}
            below={<MoveButton block onClick={() => setTarget({ merchant: row.merchant })} />}
          >
            <Stack size="md" title={row.merchant} caption={WALLET_IDS.slice(0, 3).map((id) => cell(row, id)).join(" · ")} />
          </TableItem>
        )}
      />
      <MoveMoney
        target={target}
        balances={rows}
        onClose={() => setTarget(null)}
      />
    </>
  );
}
