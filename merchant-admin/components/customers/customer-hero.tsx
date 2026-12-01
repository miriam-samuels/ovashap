"use client";

import {
  ArrowCounterClockwise,
  CalendarBlank,
  CaretLeft,
  Envelope,
  Phone,
  Prohibit,
  Storefront,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import { useChangeCustomerStatus } from "@/api/customers/customers";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TextArea } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { ROUTES } from "@/constants/routes";
import { CUSTOMER_STATUS_TONE } from "@/content/customers";
import type { Customer } from "@/types/customer";

const PATTERN_TILES = ["-top-62.5 -left-4.25", "-top-47.25 left-138.75", "-top-62.5 left-281.75"];

function Meta({ icon: MetaIcon, children }: { icon: Icon; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-1.5">
      <MetaIcon aria-hidden className="size-4.5 shrink-0" />
      <span className="truncate">{children}</span>
    </li>
  );
}

export function CustomerHero({ customer, merchantName }: { customer: Customer; merchantName: string }) {
  const change = useChangeCustomerStatus();
  const status = customer.status;
  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState("");

  return (
    <Card radius="2xl">
      <div className="relative h-38 shrink-0 overflow-hidden bg-primary-base">
        {PATTERN_TILES.map((place) => (
          <Image
            key={place}
            src="/patterns/header.svg"
            alt=""
            width={572}
            height={488}
            unoptimized
            className={`absolute max-w-none ${place}`}
          />
        ))}
        <IconButton
          asChild
          icon={CaretLeft}
          label="Back to all customers"
          tone="raised"
          className="absolute top-6 left-6"
        >
          <Link href={ROUTES.customers.all} />
        </IconButton>
      </div>

      <div className="flex flex-col gap-5 px-8 pt-4 pb-7 @3xl:flex-row @3xl:items-end">
        <div className="relative h-13 w-28 shrink-0">
          <Avatar name={customer.name} tone={customer.tone} size="hero" className="absolute -top-19 left-0" />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <h1 className="min-w-0 text-heading-sm font-semibold text-text-strong">{customer.name}</h1>
            <Badge tone={CUSTOMER_STATUS_TONE[status]} size="md" aria-live="polite">
              {status}
            </Badge>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-paragraph-sm text-text-sub">
            <Meta icon={Envelope}>{customer.email}</Meta>
            <Meta icon={Phone}>{customer.phone}</Meta>
            <Meta icon={Storefront}>{merchantName}</Meta>
            <Meta icon={CalendarBlank}>Signed up {customer.signedUpOn}</Meta>
          </ul>
        </div>

        {status === "Approved" ? (
          <Button
            hierarchy="soft-destructive"
            size="md"
            leadingIcon={Prohibit}
            className="w-full @3xl:w-auto"
            onClick={() => {
              setReason("");
              setSuspending(true);
            }}
          >
            Suspend
          </Button>
        ) : null}
        {status === "Suspended" ? (
          <Button
            hierarchy="neutral"
            size="md"
            leadingIcon={ArrowCounterClockwise}
            className="w-full @3xl:w-auto"
            disabled={change.isPending} loading={change.isPending}
            onClick={() => change.mutate({ ids: [customer.id], status: "Approved" })}
          >
            Reactivate
          </Button>
        ) : null}
      </div>

      <Modal
        open={suspending}
        onOpenChange={setSuspending}
        size="sm"
        icon={Prohibit}
        tone="error"
        title={`Suspend ${customer.name}?`}
        description={`They won’t be able to sell or withdraw. Deposits still credit. ${merchantName} will be notified.`}
        onSubmit={() => {
          if (!reason.trim() || change.isPending) return;
          change.mutate({ ids: [customer.id], status: "Suspended", reason: reason.trim() }, { onSuccess: () => setSuspending(false) });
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
              Suspend customer
            </Button>
          </>
        }
      >
        <TextArea
          label="Reason"
          hint="Required. Logged and shared with the merchant."
          required
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Why is this customer being suspended?"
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
