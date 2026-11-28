"use client";

import { Badge } from "@/components/ui/badge";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Stack } from "@/components/ui/stack";
import { useActivityLog } from "@/api/activity-log/activity-log";
import type { ActivityEntry, ActivityRole } from "@/content/activity-log";
import type { Tone } from "@/types/dashboard";

const ROLE_TONE: Record<ActivityRole, Tone> = { Merchant: "primary", Admin: "secondary", System: "neutral" };

function Role({ role }: { role: ActivityRole }) {
  return <Badge tone={ROLE_TONE[role]}>{role}</Badge>;
}

const option = (value: string) => ({ value, label: value });
const ALL = { value: "all", label: "All" };
const dash = (value?: string) => value || "—";

const DAYS: Record<string, number> = { Today: 0, "Last 7 days": 6 };

export function ActivityLogTable() {
  const { entries } = useActivityLog();
  return (
    <FilteredTable
      label="Activity log"
      rows={entries}
      rowKey={(row) => row.id}
      toolbar="stacked-compact"
      pageSize={10}
      columns={[
        { key: "time", header: "Time", width: 14, cell: (row) => <span>{row.time}</span> },
        { key: "actor", header: "Actor", width: 30, cell: (row) => <Stack title={row.actor} caption={row.org} /> },
        { key: "role", header: "Role", width: 22, cell: (row) => <Role role={row.role} /> },
        { key: "action", header: "Action", width: 38, cell: (row) => <span className="truncate font-semibold">{row.action}</span> },
        { key: "target", header: "Target", width: 28, cell: (row) => <span className="truncate font-semibold">{row.target}</span> },
        { key: "change", header: "Before → after", width: 40, wideOnly: true, cell: (row) => <span className="truncate">{dash(row.change)}</span> },
        {
          key: "reason",
          header: "Reason",
          width: "fill",
          cell: (row) => (
            <span className="truncate text-paragraph-xs text-text-sub" title={row.reason}>
              {dash(row.reason)}
            </span>
          ),
        },
        { key: "ip", header: "IP", width: 26, wideOnly: true, cell: (row) => <span className="truncate text-text-soft">{dash(row.ip)}</span> },
      ]}
      filters={[
        {
          key: "role",
          label: "Actor",
          chipPrefix: "Actor",
          options: [ALL, option("Admin"), option("Merchant"), option("System")],
          match: (row, v) => row.role === v,
        },
        {
          key: "merchant",
          label: "Merchant",
          chipPrefix: "Merchant",
          options: [ALL, ...[...new Set(entries.flatMap((row) => (row.org ? [row.org] : [])))].map(option)],
          match: (row, v) => row.org === v,
        },
        {
          key: "action",
          label: "Action",
          chipPrefix: "Action",
          options: [ALL, ...[...new Set(entries.map((row) => row.action))].map(option)],
          match: (row, v) => row.action === v,
        },
        {
          key: "date",
          label: "Date",
          options: [option("Any date"), option("Today"), option("Last 7 days")],
          match: (row, v) => !(v in DAYS) || (row.days ?? 0) <= DAYS[v],
        },
      ]}
      toggle={{ key: "money", label: "Merchant money moves", as: "chip", match: (row: ActivityEntry) => row.role === "Merchant" && row.moneyMove === true }}
      search={{
        placeholder: "Search target or IP",
        width: "md",
        match: (row, q) => `${row.target} ${row.ip ?? ""}`.toLowerCase().includes(q),
      }}
      emptyText="No activity matches these filters."
      renderItem={(row) => (
        <>
          <span className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className="text-label-md font-semibold text-text-strong">{row.time}</span>
            <span className="text-paragraph-xs text-text-sub">
              {row.actor} · {row.action} · {row.target}
            </span>
          </span>
          <Role role={row.role} />
        </>
      )}
    />
  );
}
