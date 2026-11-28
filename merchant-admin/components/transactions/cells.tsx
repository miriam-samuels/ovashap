"use client";

import { Badge } from "@/components/ui/badge";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { useMerchants } from "@/api/merchants/merchants";
import { LEDGER_STATUS_TONE } from "@/content/transactions";
import type { LedgerTransaction } from "@/types/transaction";

export function MerchantMark({ name, size }: { name: string | null | undefined; size?: React.ComponentProps<typeof MerchantLogo>["size"] }) {
  const merchant = useMerchants().data?.merchants.find((m) => m.name === name);
  const initials = (name ?? "").trim().split(/\s+/).slice(0, 2).map((word) => word[0] ?? "").join("").toUpperCase() || "?";
  return <MerchantLogo initials={merchant?.initials ?? initials} src={merchant?.logo} size={size} />;
}

export function LedgerStatus({ status }: { status: LedgerTransaction["status"] }) {
  return (
    <Badge tone={LEDGER_STATUS_TONE[status]} variant={status === "Disputed" ? "solid" : "soft"} size="sm">
      {status}
    </Badge>
  );
}

export function MerchantCell({ name }: { name: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2">
      <MerchantMark name={name} />
      <span className="truncate font-medium">{name}</span>
    </span>
  );
}

export function DoneByCell({ by }: { by: string | null }) {
  return by && by !== "Merchant" ? (
    <span className="truncate font-medium">{by}</span>
  ) : (
    <Badge tone="primary" size="sm">
      Merchant
    </Badge>
  );
}
