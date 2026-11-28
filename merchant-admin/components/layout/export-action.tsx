"use client";

import { Export } from "@phosphor-icons/react";
import { type ExportKind, useExport } from "@/api/exports/exports";
import { PageAction } from "@/components/layout/page-action";

export function ExportAction({ kind, filter, label = "Export" }: { kind: ExportKind; filter?: Record<string, unknown>; label?: string }) {
  const run = useExport();
  return (
    <PageAction
      leadingIcon={Export}
      disabled={run.isPending} loading={run.isPending}
      title={run.error?.message}
      onClick={() => run.mutate({ kind, filter })}
    >
      {run.isPending ? "Exporting…" : label}
    </PageAction>
  );
}
