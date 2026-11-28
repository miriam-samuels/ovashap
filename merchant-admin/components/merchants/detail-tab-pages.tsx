"use client";

import { useCustomers } from "@/api/customers/customers";
import { useActivityLog } from "@/api/activity-log/activity-log";
import { assetSettings, useCatalogueRoutes, useMarketSelection, useSetMarketSelection, useSetWalletAccess, useWalletAccess, withAsset } from "@/api/access/access";
import { useFundingAccounts, useMovements, walletBalances } from "@/api/sub-accounts/sub-accounts";
import { usePricing, usePricingHistory, useResetBaseRate, useSetBaseRate } from "@/api/rates/rates";
import { clockTime, relativeDay } from "@/lib/dates";
import { useSupportChats } from "@/api/chats/chats";
import { useLedger } from "@/api/transactions/transactions";
import { ActivityTable, AssetsPanel, BaseRatesTable, ChatsTable, CustomersTable, TransactionsTable } from "@/components/merchants/detail-tabs";
import { useMerchantDetail } from "@/components/merchants/merchant-detail-shell";
import { SubAccounts } from "@/components/merchants/sub-accounts";
import { useMerchantKyb } from "@/api/kyb/kyb";
import { PageSkeleton } from "@/components/ui/skeleton";

export function MerchantAssets() {
  const { merchant } = useMerchantDetail();
  const kyb = useMerchantKyb(merchant.id).data?.status ?? "Not started";
  const selection = useMarketSelection(merchant.id).data;
  const change = useSetMarketSelection();
  if (!selection) return <PageSkeleton title={false} />;
  const { coins, currencies } = assetSettings(selection);
  return (
    <AssetsPanel
      merchantName={merchant.name}
      coins={coins}
      currencies={currencies}
      kyb={kyb}
      error={change.error?.message}
      onToggle={(asset, on) =>
        change.mutate({ selection, routeIds: withAsset(selection, asset, on), reason: `${on ? "Turned on" : "Turned off"} ${asset} for customers` })
      }
    />
  );
}

export function MerchantBaseRates() {
  const { merchant } = useMerchantDetail();
  const defaults = usePricing().data?.rates ?? [];
  const own = usePricing(merchant.id).data?.rates ?? [];
  const history = usePricingHistory(merchant.id).data ?? [];
  const save = useSetBaseRate();
  const reset = useResetBaseRate();
  const rows = defaults
    .filter((d) => !d.merchantId)
    .map((d) => {
      const override = own.find((r) => r.merchantId === merchant.id && r.asset === d.asset && r.currency === d.currency);
      const last = history.find((h) => h.asset === d.asset && h.currency === d.currency);
      return {
        id: `${d.asset}-${d.currency}`.toLowerCase(),
        coin: d.asset,
        currency: d.currency,
        defaultRate: Number(d.rate),
        override: override ? Number(override.rate) : null,
        updated: last ? `${relativeDay(last.createdAt)}, ${clockTime(last.createdAt)}` : "—",
        version: override?.version,
      };
    });
  return (
    <BaseRatesTable
      merchantName={merchant.name}
      rows={rows}
      error={save.error?.message ?? reset.error?.message}
      onSave={(row, rate) => save.mutateAsync({ asset: row.coin, currency: row.currency, merchantId: merchant.id, rate, version: row.version })}
      onReset={(row) => reset.mutate({ asset: row.coin, currency: row.currency, merchantId: merchant.id, version: row.version })}
    />
  );
}

const WALLET_IDS = ["NGN", "ZAR", "USDT", "USDC", "BTC", "ETH"] as const;

export function MerchantSubAccounts() {
  const { merchant, account } = useMerchantDetail();
  const access = useWalletAccess(merchant.id).data ?? [];
  const routes = useCatalogueRoutes().data ?? [];
  const funding = useFundingAccounts(merchant.id).data ?? [];
  const { movements } = useMovements(merchant.id);
  const setAccess = useSetWalletAccess();
  const balances = walletBalances(account);
  const enabled = new Set(access.filter((a) => a.audience === "MERCHANT" && a.enabled).map((a) => a.routeId));
  const wallets = WALLET_IDS.map((id) => ({
    id,
    kind: id === "NGN" || id === "ZAR" ? ("fiat" as const) : ("crypto" as const),
    balance: balances[id] ?? 0,
    lastMovement: "—",
    on: routes.some((r) => r.asset === id && enabled.has(r.id)),
  }));
  return (
    <SubAccounts
      merchantId={merchant.id}
      merchantName={merchant.name}
      wallets={wallets}
      depositAccounts={funding}
      error={setAccess.error?.message}
      movements={movements.map((m) => ({
        id: m.id,
        date: m.date,
        wallet: m.wallet,
        type: m.type === "Top-up" ? "Top-up" : "Pull back",
        doneBy: "Admin",
        amount: m.amount,
        credit: m.credit,
        balanceAfter: m.balanceAfter,
        details: m.reason,
        inRange: m.inRange,
      }))}
      onToggle={(ids, on) =>
        setAccess.mutate({
          merchantId: merchant.id,
          routeIds: routes.filter((r) => (ids as readonly string[]).includes(r.asset)).map((r) => r.id),
          enabled: on,
          current: access,
          reason: `${on ? "Turned on" : "Turned off"} ${ids.join(", ")} for the merchant's own wallet`,
        })
      }
    />
  );
}

export function MerchantCustomers() {
  const { merchant } = useMerchantDetail();
  const customers = useCustomers(merchant.id).data?.customers ?? [];
  return (
    <CustomersTable
      rows={customers.map((c) => ({
        id: c.id,
        name: c.name,
        email: c.email,
        status: c.status,
        signedUp: c.signedUp,
        inRange: c.signedUpDaysAgo <= 30,
        wallet: c.walletSummary,
        soldNgn: c.soldNgn,
        soldZar: c.soldZar,
      }))}
    />
  );
}

export function MerchantTransactions() {
  const { merchant } = useMerchantDetail();
  const ledger = useLedger({ merchantId: merchant.id }).data ?? [];
  return (
    <TransactionsTable
      rows={ledger.flatMap((tx) =>
        tx.source === "Customer" && (tx.type === "Sale" || tx.type === "Deposit" || tx.type === "Withdrawal")
          ? [{ id: tx.id, customer: tx.doneBy ?? "—", type: tx.type, coin: tx.coin, network: tx.network, crypto: tx.crypto, payout: tx.paidTo, status: tx.status, inRange: true }]
          : [],
      )}
    />
  );
}

export function MerchantChats() {
  const { merchant } = useMerchantDetail();
  const { chats } = useSupportChats({ merchantId: merchant.id });
  return (
    <ChatsTable
      rows={chats.map((chat) => ({
        id: chat.id,
        customer: chat.customer,
        ref: `${chat.transactionId ?? chat.transactionKey ?? ""} · ${chat.summary}`,
        lastMessage: chat.last,
        time: chat.ago,
        status: chat.state,
      }))}
    />
  );
}

export function MerchantActivityLog() {
  const { merchant } = useMerchantDetail();
  const { entries } = useActivityLog(merchant.id);
  return (
    <ActivityTable
      rows={entries.map((e) => ({
        id: e.id,
        time: e.time,
        actor: e.actor,
        role: e.role,
        action: e.action,
        target: e.target,
        change: e.change ?? null,
        inRange: (e.days ?? 0) <= 30,
      }))}
    />
  );
}
