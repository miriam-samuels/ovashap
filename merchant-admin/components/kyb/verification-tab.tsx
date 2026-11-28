"use client";

import { AdminReviewBadge, KybStatusBadge, ProviderBadge, SubmissionStatusBadge } from "@/components/kyb/kyb-badges";
import { Card } from "@/components/ui/card";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { useMerchantKyb } from "@/api/kyb/kyb";
import { idLabel, type KybSubmission, kybStatus, NGN_TURNED_ON } from "@/content/kyb";
import { useMerchantDetail } from "@/components/merchants/merchant-detail-shell";

const HEADINGS = {
  KYB: {
    title: "Business verification (KYB)",
    lead: "One-time check. Needed before this merchant can use an NGN wallet. Both the provider check and admin review must pass.",
  },
  KYC: {
    title: "Individual verification (KYC)",
    lead: "One-time check. Needed before this merchant can use an NGN wallet. Both the provider check and admin review must pass.",
  },
  none: {
    title: "Verification (KYB or KYC)",
    lead: "One-time check. Needed before this merchant can use an NGN wallet. They choose KYB if they’re a registered business, or KYC with their NIN or BVN if they’re not.",
  },
} as const;

const day = (at?: string) => (at ? at.replace(/^Sent /, "").replace(/, .*$/, "").replace(/^today$/, "Today") : "—");

export function VerificationTab({ merchantId }: { merchantId: string }) {
  const { attempts = [], latest, status = "Not started" } = useMerchantKyb(merchantId).data ?? {};
  const name = useMerchantDetail().merchant.name;
  const heading = HEADINGS[latest?.type ?? "none"];
  const verifiedOn = attempts.find((a) => kybStatus(a) === "Verified")?.adminAt;

  const facts: [string, string][] = latest
    ? [
        ["Status", status],
        status === "Verified" ? ["Date verified", day(verifiedOn)] : ["Submitted", latest.submitted],
        ["Provider check", latest.provider === "Verified" ? `Verified · ${day(latest.checked)}` : latest.provider],
        [
          "Admin review",
          latest.admin === "Approved"
            ? `Approved by ${latest.reviewer ?? "an admin"} · ${day(latest.adminAt)}`
            : latest.admin === "Rejected"
              ? `Rejected · ${day(latest.adminAt)}`
              : (latest.admin ?? "—"),
        ],
        ["Attempts", String(attempts.length)],
      ]
    : [
        ["Status", "Not started"],
        ["NGN turned on", NGN_TURNED_ON[merchantId] ?? "—"],
        ["Type", "Not chosen yet"],
        ["Provider check", "—"],
        ["Attempts", "0"],
      ];

  return (
    <Card className="gap-5 p-5 @3xl:p-6">
      <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-label-md font-semibold text-text-strong">{heading.title}</h2>
          <p className="text-paragraph-sm text-text-sub">{heading.lead}</p>
        </div>
        <span className="-order-1 @xl:order-none">
          <KybStatusBadge status={status} />
        </span>
      </div>

      <dl className="grid gap-3 rounded-2xl bg-bg-surface p-4 @xl:grid-cols-5 @xl:gap-6 @xl:p-5">
        {facts.map(([label, value]) => (
          <div key={label} className="flex items-center justify-between gap-3 @xl:flex-col @xl:items-start @xl:justify-start @xl:gap-1.5">
            <dt className="text-label-xs tracking-wide text-text-soft uppercase">{label}</dt>
            <dd className="text-label-sm font-normal text-text-strong">{value}</dd>
          </div>
        ))}
      </dl>

      <h3 className="text-label-md font-semibold text-text-strong">Attempts</h3>
      {attempts.length ? (
        <FilteredTable
          chrome="none"
          label="Verification attempts"
          rows={attempts}
          rowKey={(a) => a.id}
          rowHref={(a) => ROUTES.kybSubmission(a.id)}
          columns={[
            { key: "submission", header: "Submission", width: "fill", cell: (a) => <span className="truncate font-semibold">{a.id} · #{a.attempt}</span> },
            {
              key: "id",
              header: latest?.type === "KYC" ? "ID number" : "CAC number",
              width: 30,
              wideOnly: true,
              cell: (a) => <span className="truncate">{idLabel(a)}</span>,
            },
            { key: "submitted", header: "Submitted", width: 32.5, wideOnly: true, cell: (a) => <span className="truncate">{a.submitted}</span> },
            { key: "provider", header: "Provider check", width: 30, cell: (a) => <ProviderBadge submission={a} /> },
            { key: "admin", header: "Admin review", width: 30, cell: (a) => <AdminReviewBadge submission={a} /> },
            { key: "status", header: "Status", width: 27.5, cell: (a) => <SubmissionStatusBadge submission={a} /> },
          ]}
          renderItem={(a: KybSubmission) => (
            <>
              <Stack size="md" title={`${a.id} · #${a.attempt}`} caption={`${idLabel(a)} · ${a.submitted}`} />
              <span className="ml-auto">
                <SubmissionStatusBadge submission={a} />
              </span>
            </>
          )}
        />
      ) : (
        <p className="text-paragraph-sm text-text-sub">
          No submissions yet. {name} will see “Verify your account” on their NGN wallet. You’ll get a notification when they submit.
        </p>
      )}
    </Card>
  );
}
