"use client";

import { CaretLeft } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AdjustBalanceDialog, FreezeDialog, RevealDialog } from "@/components/customers/customer-dialogs";
import { ConsoleAlert } from "@/components/ui/console-alert";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleCard } from "@/components/ui/console-card";
import { ConsoleTabs, DataTable, FilterSelect, StackCell, TableCard, type Column } from "@/components/ui/console-table";
import { KeyValues } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { FileRow } from "@/components/ui/file-row";
import { RailMark } from "@/components/ui/rail-mark";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  CURRENCY_NAMES,
  CUSTOMER_ACTIVITY,
  CUSTOMER_TABS,
  formatMoney,
  KYC_TONES,
  RECIPIENTS,
  type Currency,
  type Customer,
  type CustomerTab,
} from "@/content/customers";
import { DATE_OPTIONS, TRANSACTIONS, TX_STATUS_TONES, TX_TYPE_OPTIONS, type Transaction } from "@/content/transactions";

type Action = { kind: "freeze" | "unfreeze"; balance?: Currency } | { kind: "adjust" } | { kind: "reveal" };

export function CustomerDetail({ customer, tab }: { customer: Customer; tab: CustomerTab }) {
  const [accountFrozen, setAccountFrozen] = useState(customer.kyc === "Frozen");
  const [frozenBalances, setFrozenBalances] = useState<Currency[]>([]);
  const [action, setAction] = useState<Action | null>(null);
  const [revealed, setRevealed] = useState(0);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const kyc = accountFrozen ? "Frozen" : customer.kyc === "Frozen" ? "Verified" : customer.kyc;
  const first = customer.name.split(" ")[0];

  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => setRevealed((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [revealed]);

  const done = (title: string, description?: string) => {
    setToast({ title, description });
    setAction(null);
  };

  return (
    <>
      <Link
        href={ROUTES.customers}
        className="flex w-fit items-center gap-2 rounded-xs text-caption-xs text-text-sub outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-secondary-base"
      >
        <CaretLeft aria-hidden className="size-4 text-text-strong" />
        Customers
      </Link>

      <section className="flex flex-wrap items-center gap-4 rounded-card border border-stroke-soft p-4 @xl:p-5">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-secondary-base/10 text-page-title font-semibold text-secondary-base">
          {customer.initials}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-page-title font-bold text-text-strong">{customer.name}</h1>
            <Status tone={KYC_TONES[kyc]}>{kyc}</Status>
          </div>
          <p className="text-caption-xs text-text-sub">
            {customer.id} · {customer.country} · Joined {customer.joined} · Last active {customer.lastActive.toLowerCase()}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <ConsoleButton
            hierarchy={accountFrozen ? "primary" : "secondary"}
            className="min-w-28.5"
            onClick={() => setAction({ kind: accountFrozen ? "unfreeze" : "freeze" })}
          >
            {accountFrozen ? "Unfreeze account" : "Freeze account"}
          </ConsoleButton>
          <ConsoleButton className="min-w-28.5" onClick={() => setAction({ kind: "adjust" })}>
            Adjust balance
          </ConsoleButton>
        </div>
      </section>

      {accountFrozen ? (
        <ConsoleAlert tone="error" title="This account is frozen">
          {first} can’t send, convert or withdraw. Deposits are still credited and held. They can chat with support.
        </ConsoleAlert>
      ) : null}

      <TableCard>
        <ConsoleTabs
          label="Customer"
          value={tab}
          tabs={CUSTOMER_TABS.map((item) => ({ ...item, href: ROUTES.customer(customer.id, item.value === "overview" ? undefined : item.value) }))}
        />
        <div className="flex flex-col gap-4 p-3 @xl:p-3">
          {tab === "overview" ? (
            <>
              <div className="grid gap-4 @3xl:grid-cols-3">
                {customer.balances.map((balance) => {
                  const frozen = frozenBalances.includes(balance.cur);
                  return (
                    <div key={balance.cur} className="flex flex-col gap-3 rounded-card border border-stroke-soft bg-primary-mute p-3">
                      <div className="flex items-center gap-2">
                        <RailMark rail={balance.cur} />
                        <span className="flex-1 text-caption-xs text-text-sub">{CURRENCY_NAMES[balance.cur]} balance</span>
                        {frozen ? <Status tone="error">Frozen</Status> : null}
                        <ConsoleButton
                          hierarchy="secondary"
                          size="sm"
                          className="min-w-15"
                          onClick={() => setAction({ kind: frozen ? "unfreeze" : "freeze", balance: balance.cur })}
                        >
                          {frozen ? "Unfreeze" : "Freeze"}
                        </ConsoleButton>
                      </div>
                      <p className="text-heading-2xs font-semibold text-text-strong">{formatMoney(balance.total, balance.cur)}</p>
                      <p className="text-caption-xs text-text-sub">
                        Available {formatMoney(balance.total - balance.hold, balance.cur)} · On hold {formatMoney(balance.hold, balance.cur)}
                      </p>
                    </div>
                  );
                })}
              </div>
              <div className="grid gap-4 @3xl:grid-cols-2">
                <div className="rounded-card border border-stroke-soft p-3">
                  <KeyValues
                    title="Personal details"
                    rows={[
                      ["Full name", customer.name],
                      ["Phone", customer.phone],
                      ["Email", customer.email],
                      ["Date of birth", customer.dob],
                      ["Home address", customer.address],
                      [
                        customer.idLabel,
                        <span key="id" className="inline-flex items-center gap-2">
                          {revealed ? customer.idFull : customer.idMasked}
                          {revealed ? (
                            <span className="text-text-sub">Hides in {revealed}s</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setAction({ kind: "reveal" })}
                              className="rounded-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base"
                            >
                              Reveal
                            </button>
                          )}
                        </span>,
                      ],
                    ]}
                  />
                </div>
                <div className="rounded-card border border-stroke-soft p-3">
                  <KeyValues
                    title="Account & security"
                    rows={[
                      ["Account status", accountFrozen ? "Frozen" : "Active"],
                      ["Daily send limit", "₦5,000,000.00 · R 50,000.00"],
                      ["Sign-in", "Phone + PIN · Face ID on"],
                      ["Device", customer.device],
                      ["Last sign-in", customer.lastSignIn],
                      ["Referred by", "None"],
                    ]}
                  />
                </div>
              </div>
            </>
          ) : null}
          {tab === "transactions" ? <CustomerTransactions customer={customer} /> : null}
          {tab === "recipients" ? (
            <DataTable
              rows={RECIPIENTS}
              rowKey={(r) => r.name}
              template="minmax(--spacing(36),1.4fr)_minmax(--spacing(32),1.2fr)_minmax(--spacing(20),0.8fr)_minmax(--spacing(28),1fr)_minmax(--spacing(16),0.6fr)_minmax(--spacing(24),0.9fr)"
              minWidth="min-w-180"
              columns={[
                { header: "Recipient", cell: (r) => r.name },
                { header: "Country", cell: (r) => r.country },
                { header: "Bank", cell: (r) => r.bank },
                { header: "Account", cell: (r) => r.account },
                { header: "Payouts", cell: (r) => r.payouts },
                { header: "Added", cell: (r) => r.added },
              ]}
            />
          ) : null}
          {tab === "kyc" ? (
            <div className="grid gap-4 @3xl:grid-cols-2">
              <div className="rounded-card border border-stroke-soft p-3">
                <KeyValues
                  title="Result"
                  rows={[
                    ["Status", kyc === "Frozen" ? "Verified" : kyc],
                    ["Method", `${customer.idLabel} + selfie (Smile ID)`],
                    ["Name match", "Exact"],
                    ["Face match", "98%"],
                    ["Screening", `Clear · ${customer.joined}`],
                    ["Decided", `Automatically · ${customer.joined}, 2:14 PM`],
                  ]}
                />
              </div>
              <ConsoleCard title="Documents" className="gap-3 p-3">
                <div className="flex flex-col gap-2">
                  {[
                    { name: `${customer.idLabel} slip.jpg`, meta: "JPG · 1.2 MB" },
                    { name: "Selfie.jpg", meta: "JPG · 840 KB" },
                    { name: "Liveness check.mp4", meta: "MP4 · 3.4 MB" },
                  ].map((file) => (
                    <FileRow key={file.name} {...file} onDownload={() => setToast({ title: "Opening document", description: `${file.name} · logged in the audit log.` })} />
                  ))}
                </div>
                <p className="text-caption-xs text-text-sub">Opening a document is audit-logged.</p>
              </ConsoleCard>
            </div>
          ) : null}
          {tab === "activity" ? (
            <DataTable
              rows={CUSTOMER_ACTIVITY}
              rowKey={(a) => `${a.what}-${a.when}`}
              template="minmax(--spacing(36),1fr)_minmax(--spacing(60),2fr)_minmax(--spacing(32),1fr)"
              minWidth="min-w-150"
              columns={[
                { header: "Who", cell: (a) => <StackCell title={a.who} caption={a.role} /> },
                { header: "What", cell: (a) => <StackCell title={a.what} caption={a.detail} /> },
                { header: "When", cell: (a) => <span className="text-caption-xs text-text-sub">{a.when}</span> },
              ]}
              empty={<EmptyResults title="No admin activity yet">Reveals, freezes and adjustments on this customer show here.</EmptyResults>}
            />
          ) : null}
        </div>
      </TableCard>

      {action?.kind === "reveal" ? (
        <RevealDialog customer={customer} label={customer.idLabel} onCancel={() => setAction(null)} onReveal={() => (setAction(null), setRevealed(60))} />
      ) : null}
      {action?.kind === "freeze" || action?.kind === "unfreeze" ? (
        <FreezeDialog
          customer={customer}
          unfreeze={action.kind === "unfreeze"}
          balance={action.balance}
          onCancel={() => setAction(null)}
          onDone={(title, description) => {
            const balance = action.balance;
            if (balance) setFrozenBalances((list) => (action.kind === "freeze" ? [...list, balance] : list.filter((cur) => cur !== balance)));
            else setAccountFrozen(action.kind === "freeze");
            done(title, description);
          }}
        />
      ) : null}
      {action?.kind === "adjust" ? <AdjustBalanceDialog customer={customer} onCancel={() => setAction(null)} onDone={done} /> : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </>
  );
}

const STATUS_OPTIONS = [
  { value: "all", label: "All statuses" },
  { value: "Processing", label: "Processing" },
  { value: "Completed", label: "Completed" },
  { value: "Credited", label: "Credited" },
  { value: "Failed", label: "Failed" },
  { value: "Refunded", label: "Refunded" },
  { value: "Disputed", label: "Disputed" },
] as const;

function CustomerTransactions({ customer }: { customer: Customer }) {
  const [type, setType] = useState<(typeof TX_TYPE_OPTIONS)[number]["value"]>("all");
  const [status, setStatus] = useState<(typeof STATUS_OPTIONS)[number]["value"]>("all");
  const [date, setDate] = useState<(typeof DATE_OPTIONS)[number]["value"]>("any");
  const own = TRANSACTIONS.filter((tx) => tx.customerId === customer.id);
  const base = own.length ? own : TRANSACTIONS.slice(0, 6);
  const rows = base.filter((tx) => (type === "all" || tx.type === type) && (status === "all" || tx.status === status));
  const columns: readonly Column<Transaction>[] = [
    { header: "Transaction", cell: (tx) => `#${tx.id}` },
    { header: "Type", cell: (tx) => tx.type },
    { header: "Status", cell: (tx) => <Status tone={TX_STATUS_TONES[tx.status]}>{tx.status}</Status> },
    { header: "Amount", cell: (tx) => tx.amount },
    { header: "Rail", cell: (tx) => tx.rail },
    { header: "Date", cell: (tx) => tx.initiated },
  ];
  return (
    <div className="-mx-3 flex flex-col">
      <div className="flex flex-wrap gap-3 px-5 pb-2">
        <FilterSelect value={type} options={TX_TYPE_OPTIONS} onChange={setType} />
        <FilterSelect value={status} options={STATUS_OPTIONS} onChange={setStatus} />
        <FilterSelect value={date} options={DATE_OPTIONS} onChange={setDate} />
      </div>
      <DataTable
        rows={rows}
        columns={columns}
        template="minmax(--spacing(32),1.3fr)_minmax(--spacing(22),0.9fr)_minmax(--spacing(28),1fr)_minmax(--spacing(28),1.1fr)_minmax(--spacing(18),0.7fr)_minmax(--spacing(24),0.9fr)"
        rowKey={(tx) => tx.id}
        href={(tx) => ROUTES.transaction(tx.id)}
        minWidth="min-w-180"
        empty={<EmptyResults title="No transactions match">Deposits, conversions, payouts and withdrawals show here.</EmptyResults>}
      />
    </div>
  );
}
