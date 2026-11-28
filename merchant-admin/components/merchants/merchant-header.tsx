"use client";

import { ArrowCounterClockwise, CaretLeft, Globe, Link as LinkIcon, Prohibit } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { useChangeMerchantStatus } from "@/api/merchants/merchants";
import { PageAction } from "@/components/layout/page-action";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconButton } from "@/components/ui/icon-button";
import { TextArea } from "@/components/ui/form-controls";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import type { Tone } from "@/types/dashboard";
import type { Merchant, MerchantStatus } from "@/types/merchant";

const STATUS_TONE: Record<MerchantStatus, Tone> = {
  Active: "success",
  Pending: "warning",
  Suspended: "error",
  Rejected: "neutral",
};

export function MerchantHeader({ merchant }: { merchant: Merchant }) {
  const change = useChangeMerchantStatus();
  const status = merchant.status;
  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <Card className="gap-4 px-5 py-5 @2xl:flex-row @2xl:items-center @2xl:px-6">
      <IconButton
        asChild
        icon={CaretLeft}
        label="Back to all merchants"
        size="sm"
        className="@2xl:size-10"
        iconClassName="@2xl:size-6"
      >
        <Link href={ROUTES.merchants.all} />
      </IconButton>
      <MerchantLogo initials={merchant.initials} src={merchant.logo} size="lg" />

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <h1 className="min-w-0 text-heading-sm font-semibold text-text-strong lg:text-heading-md">
            {merchant.name}
          </h1>
          <Badge tone={STATUS_TONE[status]} size="md" aria-live="polite">
            {status}
          </Badge>
        </div>
        <ul className="flex flex-col gap-x-4 gap-y-1.5 text-label-sm font-medium text-text-sub @2xl:flex-row @2xl:flex-wrap">
          <li className="flex min-w-0 items-center gap-1.5">
            <Globe aria-hidden className="size-4 shrink-0" />
            <span className="truncate">{merchant.domain}</span>
          </li>
          {merchant.customDomain ? (
            <li className="flex min-w-0 items-center gap-1.5">
              <LinkIcon aria-hidden className="size-4 shrink-0" />
              <span className="truncate">{merchant.customDomain} · Active</span>
            </li>
          ) : null}
        </ul>
      </div>

      {status === "Active" ? (
        <PageAction
          hierarchy="soft-destructive"
          leadingIcon={Prohibit}
          className="h-10 w-full @2xl:w-auto"
          onClick={() => {
            setReason("");
            setSuspending(true);
          }}
        >
          Suspend
        </PageAction>
      ) : null}
      {status === "Suspended" ? (
        <PageAction
          leadingIcon={ArrowCounterClockwise}
          className="h-10 w-full @2xl:w-auto"
          disabled={change.isPending} loading={change.isPending}
          onClick={() => change.mutate({ id: merchant.id, status: "Active" })}
        >
          Reactivate
        </PageAction>
      ) : null}

      <Modal
        open={suspending}
        onOpenChange={setSuspending}
        size="sm"
        icon={Prohibit}
        tone="error"
        title={`Suspend ${merchant.name}?`}
        description="Their storefront shows “Temporarily unavailable” and the portal becomes read-only. Funds stay in customer wallets."
        onSubmit={() => {
          if (!reason.trim() || change.isPending) return;
          change.mutate({ id: merchant.id, status: "Suspended", reason: reason.trim() }, { onSuccess: () => setSuspending(false) });
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setSuspending(false)}>
              Cancel
            </Button>
            <Button
              type="submit"
              hierarchy="destructive"
              size="lg"
              leadingIcon={Prohibit}
              disabled={!reason.trim() || change.isPending} loading={change.isPending}
            >
              Suspend merchant
            </Button>
          </>
        }
      >
        <TextArea
          label="Reason"
          hint="Required. Sent to the merchant and logged."
          required
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Why is this merchant being suspended?"
        />
        {change.error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {change.error.message}
          </p>
        ) : null}
      </Modal>
    </Card>
  );
}
