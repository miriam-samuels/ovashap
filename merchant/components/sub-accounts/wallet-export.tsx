"use client";

import { Export } from "@phosphor-icons/react";
import { useWallet } from "@/components/sub-accounts/wallets-store";
import { Button } from "@/components/ui/button";
import { walletAmount, type WalletId } from "@/content/wallets";
import { downloadCsv } from "@/lib/csv";

export function WalletExport({ id }: { id: WalletId }) {
  const wallet = useWallet(id);
  const exportNow = () =>
    downloadCsv(
      `${id.toLowerCase()}-sub-account.csv`,
      ["Date", "Type", "Amount", "Balance after", "Details", "Reference"],
      wallet.movements.map((row) => [
        row.on.toISOString(),
        row.type,
        walletAmount(id, row.amount, { signed: true, unit: false }),
        walletAmount(id, row.balanceAfter, { unit: false }),
        row.details,
        row.reference,
      ]),
    );

  return (
    <Button hierarchy="neutral" leadingIcon={Export} disabled={wallet.movements.length === 0} onClick={exportNow}>
      Export CSV
    </Button>
  );
}
