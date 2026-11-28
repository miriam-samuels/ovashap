"use client";

import { useMemo, useState } from "react";
import { useKybQueue } from "@/api/kyb/kyb";
import { AdminReviewBadge, ProviderBadge, SubmissionStatusBadge } from "@/components/kyb/kyb-badges";
import { MerchantMark } from "@/components/transactions/cells";
import { Badge } from "@/components/ui/badge";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { FilteredTable, type TableFilter } from "@/components/ui/filtered-table";
import { SearchField, StatusTabs } from "@/components/ui/list-controls";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import { idLabel, KYB_TABS, type KybSubmission, type KybTab, kybStatus, legalLabel, TYPE_TONE } from "@/content/kyb";
import { defaultFilterValues, type FilterValues } from "@/types/filters";

const NONE: readonly KybSubmission[] = [];

const option = (value: string) => ({ value, label: value });
const ALL = { value: "all", label: "All" };
const lower = (s: string) => s.toLowerCase();

const FILTERS: readonly TableFilter<KybSubmission>[] = [
  {
    key: "type",
    label: "Type",
    chipPrefix: "Type",
    options: [ALL, option("KYB"), option("KYC")],
    match: (s, v) => s.type === v,
  },
  {
    key: "provider",
    label: "Provider check",
    chipPrefix: "Provider check",
    options: [ALL, option("Pending"), option("Verified"), option("Failed")],
    match: (s, v) => s.provider === v,
  },
  {
    key: "admin",
    label: "Admin review",
    chipPrefix: "Admin review",
    options: [ALL, option("Pending"), option("Approved"), option("Rejected")],
    match: (s, v) => s.admin === v,
  },
  {
    key: "date",
    label: "Date",
    options: [option("Last 30 days"), option("Last 90 days"), option("Any date")],
    match: () => true,
  },
];

export function KybList() {
  const submissions = useKybQueue().data?.submissions ?? NONE;
  const [tab, setTab] = useState<KybTab>("All");
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<FilterValues>(() => defaultFilterValues(FILTERS));
  const changeTab = (next: KybTab) => {
    setTab(next);
    setValues(defaultFilterValues(FILTERS));
  };

  const tabs = KYB_TABS.map((value) => ({
    value,
    label: value,
    count: value === "All" ? submissions.length : submissions.filter((s) => kybStatus(s) === value).length,
  }));

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return submissions.filter(
      (s) =>
        (tab === "All" || kybStatus(s) === tab) &&
        (!q || `${s.merchant} ${legalLabel(s)} ${s.id} ${idLabel(s)} ${s.idNumber}`.toLowerCase().includes(q)),
    );
  }, [submissions, tab, query]);

  return (
    <>
      <div className="flex flex-col gap-4 @4xl:flex-row @4xl:items-center @4xl:gap-3">
        <div className="flex gap-2 @4xl:order-2 @4xl:ml-auto">
          <SearchField
            value={query}
            onChange={setQuery}
            placeholder="Search merchant, CAC or NIN"
            className="flex-1 @4xl:w-63 @4xl:flex-none"
          />
          <FilterSheet filters={FILTERS} values={values} onApply={setValues} className="@3xl:hidden" />
        </div>
        <StatusTabs label="Verification status" tabs={tabs} value={tab} onValueChange={changeTab} className="@4xl:order-1" />
      </div>

      <FilteredTable
        key={tab}
        label="Verification submissions"
        rows={rows}
        rowKey={(s) => s.id}
        rowHref={(s) => ROUTES.kybSubmission(s.id)}
        pageSize={7}
        columns={[
          {
            key: "merchant",
            header: "Merchant",
            width: "fill",
            cell: (s) => (
              <span className="flex min-w-0 items-center gap-3">
                <MerchantMark name={s.merchant} />
                <Stack title={s.merchant} caption={legalLabel(s)} />
              </span>
            ),
          },
          {
            key: "type",
            header: "Type",
            width: 20,
            wideOnly: true,
            cell: (s) => (
              <Badge tone={TYPE_TONE[s.type]} size="sm">
                {s.type}
              </Badge>
            ),
          },
          { key: "submission", header: "Submission", width: 27.5, cell: (s) => <span className="truncate font-semibold">{s.id} · #{s.attempt}</span> },
          { key: "id", header: "CAC / ID number", width: 30, wideOnly: true, cell: (s) => <span className="truncate">{idLabel(s)}</span> },
          { key: "submitted", header: "Submitted", width: 27.5, wideOnly: true, cell: (s) => <span className="truncate">{s.submitted}</span> },
          { key: "provider", header: "Provider check", width: 27.5, cell: (s) => <ProviderBadge submission={s} /> },
          { key: "admin", header: "Admin review", width: 27.5, cell: (s) => <AdminReviewBadge submission={s} /> },
          { key: "status", header: "Status", width: 25, cell: (s) => <SubmissionStatusBadge submission={s} /> },
        ]}
        filters={FILTERS}
        filterValues={values}
        onFilterValuesChange={setValues}
        emptyText="No submissions match these filters."
        renderItem={(s: KybSubmission) => (
          <>
            <MerchantMark name={s.merchant} />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-md font-semibold text-text-strong">{s.merchant}</span>
              <span className="truncate text-paragraph-xs text-text-sub">
                {s.id} · #{s.attempt} · {s.submitted}
              </span>
              <span className="truncate text-paragraph-xs text-text-sub">
                Provider {lower(s.provider)}
                {s.admin ? ` · Admin ${lower(s.admin)}` : ""}
              </span>
            </span>
            <SubmissionStatusBadge submission={s} />
          </>
        )}
      />
    </>
  );
}
