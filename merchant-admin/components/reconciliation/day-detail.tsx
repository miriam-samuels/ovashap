"use client";

import {
  ArrowRight,
  Check,
  CheckCircle,
  Clock,
  DotsThree,
  DownloadSimple,
  Export,
  FileCsv,
  FilePdf,
  GasPump,
  PencilSimple,
  Receipt,
  UploadSimple,
  WarningCircle,
} from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useState } from "react";
import { PageHeader } from "@/components/layout/page";
import { PageAction } from "@/components/layout/page-action";
import { ReconStatusBadge } from "@/components/reconciliation/report-table";
import { Button } from "@/components/ui/button";
import { Card, CardHeading } from "@/components/ui/card";
import { DropdownSelect } from "@/components/ui/dropdown-select";
import { FilterSheet } from "@/components/ui/filter-sheet";
import { FilteredTable } from "@/components/ui/filtered-table";
import { Form } from "@/components/ui/form";
import { SelectField, TextArea } from "@/components/ui/form-controls";
import { IconTile } from "@/components/ui/icon-tile";
import { Stack } from "@/components/ui/stack";
import { ROUTES } from "@/constants/routes";
import {
  type Cause,
  CAUSES,
  type DayDetail,
  type Explanation,
  type Figure,
  type ReconRow,
  reconTitle,
  type UnmatchedLine,
} from "@/content/reconciliation";
import { downloadPrivateFile } from "@/api/private-files";
import { cn } from "@/lib/cn";
import type { FilterDef } from "@/types/filters";

const fileMeta = (file: File) => `${file.name.split(".").pop()?.toUpperCase()} · ${Math.max(1, Math.round(file.size / 1024))} KB`;

const CAUSE_ICON: Record<Cause, Icon> = {
  "Provider fees": Receipt,
  "Network fees": GasPump,
  "Timing difference": Clock,
  "Manual adjustment": PencilSimple,
  Other: DotsThree,
};

const SOURCE_FILTER: FilterDef = {
  key: "source",
  label: "Source",
  chipPrefix: "Source",
  options: [
    { value: "all", label: "All" },
    { value: "Provider", label: "Provider" },
    { value: "Ledger", label: "Ledger" },
  ],
};

const figureTones = {
  plain: { box: "border-stroke-soft bg-bg-default", label: "text-text-sub", value: "text-text-strong" },
  open: { box: "border-transparent bg-error-mute", label: "text-error-dark", value: "text-error-dark" },
  explained: { box: "border-transparent bg-primary-mute", label: "text-text-sub", value: "text-primary-base" },
} as const;

function FigureCard({ figure, tone = "plain" }: { figure: Figure; tone?: keyof typeof figureTones }) {
  return (
    <div className={cn("flex flex-col gap-1 rounded-2xl border p-4", figureTones[tone].box)}>
      <span className={cn("text-caption-md font-medium", figureTones[tone].label)}>{figure.label}</span>
      <span className={cn("text-label-lg font-semibold", figureTones[tone].value)}>{figure.value}</span>
      {figure.caption ? <span className="text-paragraph-xs text-text-sub">{figure.caption}</span> : null}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-label-sm font-medium text-text-sub">{label}</span>
      {children}
    </div>
  );
}

function UnmatchedLines({ detail, source, explained }: { detail: DayDetail; source: string; explained: boolean }) {
  const { lines } = detail;
  const crypto = detail.kind === "crypto";
  const rows = lines.rows.filter((line) => source === "all" || line.source === source);
  return (
    <FilteredTable
      label={lines.title}
      header={<CardHeading title={lines.title} description={lines.description} />}
      rows={rows}
      rowKey={(line) => line.id}
      columns={[
        { key: "time", header: "Time", width: 18, cell: (line) => <span className="font-medium text-text-sub">{line.time}</span> },
        {
          key: "ref",
          header: lines.refHeader,
          width: 38,
          cell: (line) => <span className={cn("truncate font-medium", crypto && "text-primary-base")}>{line.ref}</span>,
        },
        { key: "description", header: "Description", width: "fill", cell: (line) => <span className="truncate font-medium text-text-sub">{line.description}</span> },
        { key: "amount", header: "Amount", width: 28, align: "right", cell: (line) => <span className="font-semibold">{line.amount}</span> },
      ]}
      filters={[
        {
          key: "scope",
          label: lines.filterLabel,
          chipPrefix: lines.filterLabel,
          options: crypto
            ? [{ value: lines.filterValue, label: lines.filterValue }]
            : [
                { value: "all", label: "All" },
                { value: lines.filterValue, label: lines.filterValue },
              ],
          match: () => true,
        },
      ]}
      search={{ placeholder: "Search reference", match: (line, q) => line.ref.toLowerCase().includes(q) }}
      emptyText="No unmatched lines from this source."
      renderItem={(line: UnmatchedLine) => (
        <>
          <Stack size="md" title={line.time} caption={`${line.ref} · ${line.description}`} />
          <span className="ml-auto shrink-0 text-label-md font-semibold text-text-strong">{line.amount}</span>
        </>
      )}
      footer={
        explained && detail.linesTotal ? (
          <p className="mt-2 flex items-center gap-2.5 rounded-xl bg-success-mute px-4 py-3.5 text-label-sm font-medium text-text-strong">
            <CheckCircle aria-hidden weight="fill" className="size-4.5 shrink-0 text-success-base" />
            {detail.linesTotal}
          </p>
        ) : null
      }
    />
  );
}

export type ExplainInput = { cause: Cause; text: string; file: File | null };

function ExplainForm({ detail, onSubmit }: { detail: DayDetail; onSubmit: (input: ExplainInput) => Promise<unknown> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [cause, setCause] = useState<Cause>(detail.kind === "fiat" ? "Provider fees" : "Network fees");
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const submit = () => {
    if (!text.trim()) return;
    setBusy(true);
    setError(undefined);
    onSubmit({ cause, text: text.trim(), file })
      .catch((reason: Error) => setError(reason.message))
      .finally(() => setBusy(false));
  };

  return (
    <Form onSubmit={submit} busy={busy} className="contents">
      <Card className="gap-4 p-6">
        <h2 className="text-label-lg font-semibold text-text-strong">Explain this difference</h2>
        <SelectField
          size="lg"
          label="Cause"
          value={cause}
          onChange={(event) => setCause(event.target.value as Cause)}
          options={CAUSES.map((value) => ({ value, label: value }))}
        />
        <TextArea
          size="lg"
          label="Explanation"
          required
          placeholder={detail.example}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-bg-surface px-3.5 py-3 transition-colors focus-within:ring-2 focus-within:ring-primary-base hover:bg-bg-layer">
          <input
            type="file"
            accept=".pdf,.csv,image/*"
            className="sr-only"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
          />
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-bg-layer text-text-sub">
            <UploadSimple aria-hidden className="size-4.5" />
          </span>
          <Stack
            title={file ? file.name : "Attach a statement"}
            caption={file ? fileMeta(file) : detail.attachmentHint}
          />
        </label>
        {error ? (
          <p role="alert" className="text-caption-md text-error-base">
            {error}
          </p>
        ) : null}
        <Button type="submit" leadingIcon={Check} block disabled={!text.trim()} loading={busy}>
          Mark as explained
        </Button>
      </Card>
    </Form>
  );
}

function ExplanationCard({ explanation, flaggedAt }: { explanation: Explanation; flaggedAt: string }) {
  const CauseIcon = CAUSE_ICON[explanation.cause];
  const csv = explanation.file?.name.toLowerCase().endsWith(".csv");
  return (
    <Card className="gap-4 p-6">
      <h2 className="text-title-lg font-semibold text-text-strong">Explanation</h2>
      <Field label="Cause">
        <span className="inline-flex h-7.5 items-center gap-1.5 self-start rounded-full bg-bg-layer px-3 text-label-sm font-semibold text-text-strong">
          <CauseIcon aria-hidden className="size-4" />
          {explanation.cause}
        </span>
      </Field>
      <Field label="Explanation">
        <p className="text-paragraph-sm text-text-strong">{explanation.text}</p>
      </Field>
      {explanation.file ? (
        <Field label="Attachment">
          <div className="flex items-center gap-3 rounded-xl bg-bg-surface p-3">
            <IconTile icon={csv ? FileCsv : FilePdf} size="md" tone="primary" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-sm font-semibold text-text-strong">{explanation.file.name}</span>
              <span className="text-paragraph-xs text-text-sub">{explanation.file.meta}</span>
            </span>
            <button
              type="button"
              disabled={!explanation.file.path}
              onClick={() => explanation.file?.path && void downloadPrivateFile(explanation.file.path, explanation.file.name).catch(() => undefined)}
              aria-label={`Download ${explanation.file.name}`}
              className="grid size-8 shrink-0 place-items-center rounded-full text-text-sub outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <DownloadSimple aria-hidden className="size-4.5" />
            </button>
          </div>
        </Field>
      ) : null}
      <Field label="History">
        <ol className="flex flex-col">
          {[
            { icon: <WarningCircle aria-hidden className="size-4.5 text-text-soft" />, title: "Flagged · Needs explanation", sub: `System · ${flaggedAt}` },
            {
              icon: <CheckCircle aria-hidden weight="fill" className="size-4.5 text-primary-base" />,
              title: "Marked as explained",
              sub: `${explanation.by} · ${explanation.at}`,
            },
          ].map((item) => (
            <li key={item.title} className="flex items-start gap-2.5 py-1.5">
              <span className="shrink-0">{item.icon}</span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <span className="text-label-sm font-semibold text-text-strong">{item.title}</span>
                <span className="text-paragraph-xs text-text-sub">{item.sub}</span>
              </span>
            </li>
          ))}
        </ol>
      </Field>
      <Link
        href={ROUTES.activityLog}
        className="inline-flex items-center gap-1.5 self-start text-label-sm font-semibold text-primary-base outline-none hover:underline focus-visible:underline"
      >
        View in Activity log
        <ArrowRight aria-hidden className="size-3.5" />
      </Link>
    </Card>
  );
}

export function DayDetailView({
  row,
  detail,
  onExplain,
  onExport,
}: {
  row: ReconRow;
  detail: DayDetail;
  onExplain: (input: ExplainInput) => Promise<unknown>;
  onExport: () => void;
}) {
  const explanation = detail.explanation ?? null;
  const [source, setSource] = useState("all");
  const status = explanation ? "Explained" : row.status;

  return (
    <>
      <PageHeader
        title={reconTitle(row)}
        back={{ href: ROUTES.reconciliation, label: "Back to reconciliation", tone: "outline" }}
        badge={<ReconStatusBadge status={status} size="md" />}
        wrap
        actions={
          <div className="flex items-center gap-3">
            <span className="hidden @xl:inline-flex">
              <DropdownSelect variant="chip" filter={SOURCE_FILTER} value={source} onValueChange={setSource} />
            </span>
            <PageAction leadingIcon={Export} onClick={onExport}>
              Export the day
            </PageAction>
            <FilterSheet
              filters={[SOURCE_FILTER]}
              values={{ source }}
              onApply={(values) => setSource(values.source ?? "all")}
              className="@xl:hidden"
            />
          </div>
        }
      />

      <div className={cn("grid gap-4", detail.kind === "fiat" ? "@xl:grid-cols-2 @4xl:grid-cols-3" : "@4xl:grid-cols-3")}>
        {detail.figures.map((figure) => (
          <FigureCard key={figure.label} figure={figure} />
        ))}
        <FigureCard figure={detail.difference} tone={explanation ? "explained" : "open"} />
      </div>

      <div className="grid items-start gap-4 @4xl:grid-cols-[minmax(0,1fr)_--spacing(100)] @4xl:gap-6">
        <UnmatchedLines detail={detail} source={source} explained={explanation !== null} />
        {explanation ? <ExplanationCard explanation={explanation} flaggedAt={detail.flaggedAt} /> : <ExplainForm detail={detail} onSubmit={onExplain} />}
      </div>
    </>
  );
}
