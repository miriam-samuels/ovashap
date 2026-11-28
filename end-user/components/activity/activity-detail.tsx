"use client";

import { useActivityDetail } from "@/api/wallet/wallet";
import { DepositDetail } from "@/components/activity/deposit-detail";
import { Receipt } from "@/components/activity/receipt";
import { SaleDetail } from "@/components/activity/sale-detail";
import { WithdrawalDetail } from "@/components/activity/withdrawal-detail";
import { useWallet } from "@/components/wallet/wallet-store";
import NotFound from "@/app/not-found";

export function ActivityDetail({ id, receipt = false }: { id: string; receipt?: boolean }) {
  const { activity, loading } = useWallet();
  const listed = activity.find((entry) => entry.id === id);
  const item = useActivityDetail(listed).data ?? listed;
  if (!item) return loading ? null : <NotFound />;

  if (receipt) return item.kind === "sale" && item.status === "Completed" ? <Receipt sale={item} /> : <NotFound />;

  switch (item.kind) {
    case "deposit":
      return <DepositDetail deposit={item} status={item.status} />;
    case "sale":
      return <SaleDetail sale={item} status={item.status} />;
    case "withdrawal":
      return <WithdrawalDetail withdrawal={item} />;
  }
}
