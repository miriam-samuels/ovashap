"use client";

import type { Icon } from "@phosphor-icons/react";
import { ArrowCounterClockwise, CalendarBlank, CaretLeft, Check, Envelope, Phone, Prohibit, X } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useState } from "react";
import { useChangeCustomerStatuses } from "@/api/customers/customers";
import { type Decision, DecisionDialog } from "@/components/customers/customer-dialogs";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { Card } from "@/components/ui/card";
import { TextArea } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { Modal } from "@/components/ui/modal";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CUSTOMER_STATUS_TONE } from "@/content/customers";
import type { Customer, CustomerStatus } from "@/types/customer";

const PATTERN_TILES = ["-top-62.5 -left-4.25", "-top-47.25 left-138.75", "-top-62.5 left-281.75"];

function Meta({ icon: MetaIcon, children }: { icon: Icon; children: React.ReactNode }) {
  return (
    <li className="flex min-w-0 items-center gap-1.5">
      <MetaIcon aria-hidden className="size-4.5 shrink-0" />
      <span className="truncate">{children}</span>
    </li>
  );
}

export function CustomerHero({ customer }: { customer: Customer }) {
  const { status, suspension } = customer;
  const [suspending, setSuspending] = useState(false);
  const [reason, setReason] = useState("");
  const [deciding, setDeciding] = useState<Decision | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const change = useChangeCustomerStatuses();

  const changeTo = (next: CustomerStatus, done: string, why?: string) =>
    change.mutate(
      { ids: [customer.id], status: next, reason: why },
      { onSuccess: () => setToast(`${customer.name} ${done}`), onError: (error) => setToast(error.message) },
    );
  const suspend = () => {
    changeTo("Suspended", "suspended", reason.trim());
    setSuspending(false);
  };
  const reactivate = () => changeTo("Approved", "re-activated");

  return (
    <>
      <Card radius="2xl">
        <div className="relative h-28 shrink-0 overflow-hidden bg-primary-base @3xl:h-38">
          {PATTERN_TILES.map((place) => (
            <Image key={place} src="/patterns/header.svg" alt="" width={572} height={488} unoptimized className={`absolute max-w-none ${place}`} />
          ))}
          <IconButton asChild icon={CaretLeft} label="Back to customers" tone="raised" className="absolute top-4 left-4 @3xl:top-6 @3xl:left-6">
            <Link href={ROUTES.customers} />
          </IconButton>
        </div>

        <div className="flex flex-col gap-3 px-4 pt-4 pb-5 @3xl:flex-row @3xl:items-end @3xl:gap-5 @3xl:px-8 @3xl:pb-7">
          <div className="relative h-7 w-20 shrink-0 @3xl:h-13 @3xl:w-28">
            <Avatar
              name={customer.name}
              tone={customer.tone}
              size="hero"
              className="absolute -top-13 left-0 size-20 text-heading-md @3xl:-top-19 @3xl:size-28 @3xl:text-avatar-hero"
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <h1 className="min-w-0 text-heading-sm font-semibold text-text-strong">{customer.name}</h1>
              <Badge tone={CUSTOMER_STATUS_TONE[status]} size="md" aria-live="polite">
                {status}
              </Badge>
            </div>
            <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-paragraph-sm text-text-sub">
              <Meta icon={Envelope}>{customer.email}</Meta>
              <Meta icon={Phone}>{customer.phone}</Meta>
              <Meta icon={CalendarBlank}>Signed up {customer.signedUpOn}</Meta>
            </ul>
          </div>

          {status === "Approved" ? (
            <Button
              hierarchy="soft-destructive"
              leadingIcon={Prohibit}
              className="self-start @3xl:self-auto"
              onClick={() => {
                setReason("");
                setSuspending(true);
              }}
            >
              Suspend
            </Button>
          ) : null}
          {status === "Pending" ? (
            <div className="flex gap-3">
              <Button hierarchy="neutral" leadingIcon={X} className="flex-1 @3xl:flex-none" onClick={() => setDeciding("reject")}>
                Reject
              </Button>
              <Button leadingIcon={Check} className="flex-1 @3xl:flex-none" onClick={() => setDeciding("approve")}>
                Approve
              </Button>
            </div>
          ) : null}
        </div>
      </Card>

      {status === "Suspended" && suspension ? (
        <Callout
          tone="error"
          size="banner"
          icon={Prohibit}
          title={`Suspended ${suspension.at}`}
          action={
            <Button size="sm" leadingIcon={ArrowCounterClockwise} onClick={reactivate}>
              Re-activate
            </Button>
          }
        >
          Reason: {suspension.reason} They can’t sell or withdraw; deposits still credit.
        </Callout>
      ) : null}

      <Modal
        open={suspending}
        onOpenChange={setSuspending}
        size="xs"
        icon={Prohibit}
        tone="error"
        title={`Suspend ${customer.name}?`}
        description="They won’t be able to sell or withdraw. Deposits sent to their wallet still credit."
        onSubmit={() => {
          if (!reason.trim()) return;
          suspend();
        }}
        footer={
          <>
            <Button hierarchy="muted" size="lg" onClick={() => setSuspending(false)}>
              Cancel
            </Button>
            <Button type="submit" hierarchy="destructive" size="lg" leadingIcon={Prohibit} disabled={!reason.trim()}>
              Suspend
            </Button>
          </>
        }
      >
        <TextArea
          label="Reason"
          hint="Required. Kept on the customer’s record."
          required
          rows={3}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          placeholder="Why is this customer being suspended?"
        />
      </Modal>

      <DecisionDialog
        decision={deciding}
        customers={[customer]}
        onOpenChange={(open) => !open && setDeciding(null)}
        onConfirm={(decision) => {
          changeTo(decision === "approve" ? "Approved" : "Rejected", decision === "approve" ? "approved" : "rejected");
          setDeciding(null);
        }}
      />
      <Toast open={toast !== null} onOpenChange={(open) => !open && setToast(null)} title={toast ?? ""} />
    </>
  );
}
