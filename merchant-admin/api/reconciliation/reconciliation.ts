"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { sha256, uploadPrivate } from "@/api/private-files";
import {
  DECIDE_RECONCILIATION_MUTATION,
  PREPARE_RECONCILIATION_ATTACHMENT_MUTATION,
  RECONCILIATION_EXPORT_QUERY,
  RECONCILIATION_LINES_QUERY,
  RECONCILIATION_QUERY,
  RECONCILIATIONS_QUERY,
} from "./document";
import type { Cause, DayDetail, Explanation, ReconRow, ReconStatus, UnmatchedLine } from "@/content/reconciliation";
import { clockTime, daysAgo } from "@/lib/dates";
import { downloadText } from "@/lib/download";
import { unitsToDecimal } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin, Fiat } from "@/types/dashboard";

type ApiAttachment = { id: string; name: string; mime: string; size: number; downloadPath: string | null };
type ApiRun = {
  id: string;
  day: string;
  asset: string;
  network: string;
  decimals: number;
  status: string;
  simulated: boolean;
  openingUnits: string;
  inflowUnits: string;
  outflowUnits: string;
  expectedUnits: string;
  customerUnits: string;
  merchantUnits: string;
  platformUnits: string;
  mainUnits: string | null;
  unsweptUnits: string | null;
  actualUnits: string | null;
  differenceUnits: string | null;
  unmatchedLedger: number;
  unmatchedProvider: number;
  createdAt: string;
  decisionVersion: number | null;
  decision: { id: string; version: number; action: string; cause: string | null; explanation: string; actorId: string; createdAt: string; attachments: ApiAttachment[] } | null;
};
type ApiLine = { id: string; source: string; reference: string; occurredAt: string; units: string; description: string; matched: boolean };

const STATUS: Record<string, ReconStatus> = { BALANCED: "Balanced", NEEDS_EXPLANATION: "Needs explanation", EXPLAINED: "Explained" };
const CAUSE: Record<string, Cause> = { PROVIDER_FEES: "Provider fees", NETWORK_FEES: "Network fees", TIMING: "Timing difference", OTHER: "Other" };
export const API_CAUSE: Record<Cause, string> = {
  "Provider fees": "PROVIDER_FEES",
  "Network fees": "NETWORK_FEES",
  "Timing difference": "TIMING",
  "Manual adjustment": "OTHER",
  Other: "OTHER",
};
const SYMBOL: Record<string, string> = { NGN: "₦", ZAR: "R" };
const fiat = (asset: string) => asset === "NGN" || asset === "ZAR";

function amount(run: Pick<ApiRun, "asset" | "decimals">, units: string | null, sign = false) {
  if (units === null) return "—";
  const negative = units.startsWith("-");
  const value = unitsToDecimal(units.replace("-", ""), run.decimals, fiat(run.asset) ? 2 : 4);
  const prefix = negative ? "−" : sign ? "+" : "";
  return fiat(run.asset) ? `${prefix}${SYMBOL[run.asset]}${value}` : `${prefix}${value} ${run.asset}`;
}

const dayLabel = (day: string) => new Date(`${day.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

function toRow(run: ApiRun): ReconRow {
  return {
    id: run.id,
    day: dayLabel(run.day),
    key: run.asset as Fiat | Coin,
    network: fiat(run.asset) ? undefined : networkName(run.network),
    expected: amount(run, run.expectedUnits),
    actual: amount(run, run.actualUnits),
    difference: amount(run, run.differenceUnits),
    status: STATUS[run.status] ?? "Needs explanation",
    inRange: daysAgo(run.day) <= 30,
  };
}

function toExplanation(run: ApiRun): Explanation | undefined {
  const d = run.decision;
  if (!d || d.action !== "EXPLAIN") return undefined;
  const file = d.attachments[0];
  return {
    cause: CAUSE[d.cause ?? ""] ?? "Other",
    text: d.explanation,
    file: file ? { name: file.name, meta: `${(file.name.split(".").pop() ?? "file").toUpperCase()} · ${Math.max(1, Math.round(file.size / 1024))} KB`, path: file.downloadPath ?? undefined } : undefined,
    by: "Admin",
    at: new Date(d.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
  };
}

function toDetail(run: ApiRun, lines: readonly ApiLine[]): DayDetail {
  const kind = fiat(run.asset) ? "fiat" : "crypto";
  const add = (a: string, b: string | null) => (BigInt(a) + BigInt(b ?? "0")).toString();
  const rows: UnmatchedLine[] = lines
    .filter((l) => !l.matched)
    .map((l) => ({
      id: l.id,
      time: clockTime(l.occurredAt),
      ref: l.reference,
      description: l.description,
      amount: amount(run, l.units),
      source: l.source === "LEDGER" ? "Ledger" : "Provider",
    }));
  return {
    slug: run.id,
    flaggedAt: new Date(run.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }),
    kind,
    figures:
      kind === "fiat"
        ? [
            { label: "Opening balance", value: amount(run, run.openingUnits) },
            { label: "Payouts", value: amount(run, `-${run.outflowUnits.replace("-", "")}`) },
            { label: "Funding", value: amount(run, run.inflowUnits, true) },
            { label: "Expected", value: amount(run, run.expectedUnits) },
            { label: "Actual (provider)", value: amount(run, run.actualUnits) },
          ]
        : [
            {
              label: "Expected (ledger)",
              value: amount(run, run.expectedUnits),
              caption: `User wallets ${amount(run, add(run.customerUnits, run.merchantUnits))} + your inventory ${amount(run, run.platformUnits)}`,
            },
            {
              label: "Actual (on chain)",
              value: amount(run, run.actualUnits),
              caption: `Main wallet ${amount(run, run.mainUnits)} + unswept addresses ${amount(run, run.unsweptUnits)}`,
            },
          ],
    difference: { label: "Difference", value: amount(run, run.differenceUnits), caption: run.simulated ? "Simulated" : undefined },
    lines: {
      title: kind === "fiat" ? "Unmatched provider lines" : "Unmatched on-chain lines",
      description: kind === "fiat" ? "On the provider statement or in the ledger, but not both." : "Moved on chain or in the ledger, but not both.",
      refHeader: kind === "fiat" ? "Provider ref" : "Tx hash",
      filterLabel: kind === "fiat" ? "Currency" : "Network",
      filterValue: kind === "fiat" ? run.asset : networkName(run.network),
      rows,
    },
    explanation: toExplanation(run),
    example: "",
    attachmentHint: kind === "fiat" ? "The provider statement for the day" : "The explorer export for the day",
  };
}

export const useReconciliations = () =>
  useQuery<ApiRun[], APIError, ReconRow[]>({
    queryKey: ["reconciliations"],
    queryFn: async () => (await fetcher<{ reconciliations: ApiRun[] }>(RECONCILIATIONS_QUERY, { first: 100 })).reconciliations,
    select: (runs) => runs.map(toRow),
  });

export const useReconciliationDay = (id: string) =>
  useQuery<{ run: ApiRun; lines: ApiLine[] }, APIError, { row: ReconRow; detail: DayDetail; run: ApiRun }>({
    queryKey: ["reconciliation", id],
    queryFn: async () => {
      const [run, lines] = await Promise.all([
        fetcher<{ reconciliation: ApiRun }>(RECONCILIATION_QUERY, { id }),
        fetcher<{ reconciliationLines: ApiLine[] }>(RECONCILIATION_LINES_QUERY, { runId: id, unmatchedOnly: true }),
      ]);
      return { run: run.reconciliation, lines: lines.reconciliationLines };
    },
    select: ({ run, lines }) => ({ row: toRow(run), detail: toDetail(run, lines), run }),
  });

export const useExplainDifference = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { run: ApiRun; cause: Cause; explanation: string; file?: File | null }>({
    mutationFn: async ({ run, cause, explanation, file }) => {
      const attachmentIds: string[] = [];
      if (file) {
        const bytes = await file.arrayBuffer();
        const mime = file.type || (file.name.endsWith(".csv") ? "text/csv" : "application/octet-stream");
        const slot = (
          await fetcher<{ prepareReconciliationAttachment: { id: string; uploadPath: string } }>(PREPARE_RECONCILIATION_ATTACHMENT_MUTATION, {
            input: { runId: run.id, name: file.name, mime, size: file.size, sha256: await sha256(bytes) },
          })
        ).prepareReconciliationAttachment;
        await uploadPrivate(slot.uploadPath, bytes, mime);
        attachmentIds.push(slot.id);
      }
      await fetcher(DECIDE_RECONCILIATION_MUTATION, {
        input: {
          idempotencyKey: crypto.randomUUID(),
          runId: run.id,
          expectedVersion: run.decisionVersion ?? 0,
          action: "EXPLAIN",
          cause: API_CAUSE[cause],
          explanation,
          acknowledgedDifferenceUnits: run.differenceUnits ?? "0",
          attachmentIds,
        },
      });
    },
    onSuccess: (_, { run }) => {
      void queryClient.invalidateQueries({ queryKey: ["reconciliation", run.id] });
      void queryClient.invalidateQueries({ queryKey: ["reconciliations"] });
    },
  });
};

export const useExportReconciliation = () =>
  useMutation<void, APIError, string>({
    mutationFn: async (runId) => {
      const result = (await fetcher<{ reconciliationExport: { fileName: string; csv: string } }>(RECONCILIATION_EXPORT_QUERY, { runId })).reconciliationExport;
      downloadText(result.fileName, result.csv);
    },
  });
