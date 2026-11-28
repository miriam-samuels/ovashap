"use client";

import { CaretLeft, Check, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useCatalogueRoutes, useMarketSelection, useSetMarketSelection, useSetWalletAccess, useWalletAccess } from "@/api/access/access";
import { useChangeMerchantStatus } from "@/api/merchants/merchants";
import { usePricing, useSetBaseRate } from "@/api/rates/rates";
import { PageAction } from "@/components/layout/page-action";
import { type ApprovalSettings, ApproveDialog, type BaseRates, RejectDialog } from "@/components/merchants/review-dialogs";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import type { Coin, Fiat, Tone } from "@/types/dashboard";
import type { MerchantStatus } from "@/types/merchant";

const STATUS: Record<MerchantStatus, { label: string; tone: Tone }> = {
  Pending: { label: "Pending review", tone: "warning" },
  Active: { label: "Approved", tone: "success" },
  Rejected: { label: "Rejected", tone: "neutral" },
  Suspended: { label: "Suspended", tone: "error" },
};

export function ReviewHeader({
  id,
  status: decision,
  name,
  initials,
  logo,
  brandColor,
}: {
  id: string;
  status: MerchantStatus;
  name: string;
  initials: string;
  logo?: string;
  brandColor?: string;
}) {
  const change = useChangeMerchantStatus();
  const pricing = usePricing().data;
  const selection = useMarketSelection(id).data;
  const access = useWalletAccess(id).data ?? [];
  const catalogue = useCatalogueRoutes().data ?? [];
  const setSelection = useSetMarketSelection();
  const setAccess = useSetWalletAccess();
  const setRate = useSetBaseRate();
  const [approving, setApproving] = useState(false);
  const [approveError, setApproveError] = useState<string>();

  const baseRates: BaseRates = { NGN: {}, ZAR: {} };
  for (const r of pricing?.rates ?? []) if (!r.merchantId) baseRates[r.currency][r.asset] = Number(r.rate);

  const approve = async (settings: ApprovalSettings) => {
    await change.mutateAsync({ id, status: "Active" });
    const reason = "Set when the merchant was approved";
    if (selection) {
      const routeIds = selection.routes
        .filter(({ rule }) => (rule.network === "fiat" ? settings.payoutCurrencies[rule.asset as Fiat] : settings.coins[rule.asset as Coin]))
        .map(({ rule }) => rule.id)
        .sort();
      await setSelection.mutateAsync({ selection, routeIds, reason });
    }
    const wanted = catalogue.filter((r) =>
      r.asset === "NGN" || r.asset === "ZAR" ? settings.wallets[r.asset] : settings.wallets.Crypto && ["USDT", "USDC", "BTC", "ETH"].includes(r.asset),
    );
    if (wanted.length) await setAccess.mutateAsync({ merchantId: id, routeIds: wanted.map((r) => r.id), enabled: true, current: access, reason });
    for (const [key, rate] of Object.entries(settings.overrides ?? {})) {
      const [currency, asset] = key.split(":") as [Fiat, Coin];
      const existing = pricing?.rates.find((r) => r.merchantId === id && r.asset === asset && r.currency === currency);
      await setRate.mutateAsync({ asset, currency, merchantId: id, rate: String(rate), version: existing?.version });
    }
  };
  const [dialog, setDialog] = useState<"approve" | "reject" | null>(null);
  const [round, setRound] = useState(0);
  const openDialog = (which: "approve" | "reject") => {
    setRound((n) => n + 1);
    setDialog(which);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      <div className="flex w-full min-w-0 items-center gap-3 lg:w-auto">
        <IconButton
          asChild
          icon={CaretLeft}
          label="Back to pending applications"
          tone="outline"
          size="sm"
          className="lg:size-10"
          iconClassName="lg:size-6"
        >
          <Link href={ROUTES.merchants.byStatus("pending")} />
        </IconButton>
        <MerchantLogo initials={initials} src={logo} color={brandColor} size="md" />
        <h1 className="min-w-0 truncate text-heading-sm font-semibold text-text-strong lg:text-heading-md">
          {name}
        </h1>
      </div>

      <Badge tone={STATUS[decision].tone} size="md" aria-live="polite">
        {STATUS[decision].label}
      </Badge>
      <div className="hidden flex-1 lg:block" />

      {decision === "Pending" ? (
        <>
          <PageAction
            hierarchy="outline-destructive"
            leadingIcon={X}
            onClick={() => openDialog("reject")}
          >
            Reject
          </PageAction>
          <PageAction hierarchy="primary" leadingIcon={Check} onClick={() => openDialog("approve")}>
            Approve
          </PageAction>
        </>
      ) : null}

      <ApproveDialog
        key={`approve-${round}`}
        open={dialog === "approve"}
        onOpenChange={(open) => setDialog(open ? "approve" : null)}
        baseRates={baseRates}
        onApprove={(settings) => {
          setApproving(true);
          setApproveError(undefined);
          approve(settings)
            .then(() => setDialog(null), (error: Error) => setApproveError(error.message))
            .finally(() => setApproving(false));
        }}
        error={approveError}
        pending={approving}
      />
      <RejectDialog
        key={`reject-${round}`}
        open={dialog === "reject"}
        onOpenChange={(open) => setDialog(open ? "reject" : null)}
        onReject={(reason) => change.mutate({ id, status: "Rejected", reason }, { onSuccess: () => setDialog(null) })}
        error={change.error?.message}
        pending={change.isPending}
      />
    </div>
  );
}
