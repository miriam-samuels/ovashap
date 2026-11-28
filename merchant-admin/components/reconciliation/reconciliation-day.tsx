"use client";

import { useExplainDifference, useExportReconciliation, useReconciliationDay } from "@/api/reconciliation/reconciliation";
import { DayDetailView } from "@/components/reconciliation/day-detail";
import { Card } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/skeleton";

export function ReconciliationDay({ id }: { id: string }) {
  const query = useReconciliationDay(id);
  const explain = useExplainDifference();
  const exportDay = useExportReconciliation();
  if (query.error) {
    return (
      <Card className="items-start gap-1 p-6">
        <p className="text-label-md font-semibold text-text-strong">We couldn’t open this day</p>
        <p className="text-paragraph-sm text-text-sub">{query.error.message}</p>
      </Card>
    );
  }
  if (!query.data) return <PageSkeleton title={false} />;
  const { row, detail, run } = query.data;
  return (
    <DayDetailView
      row={row}
      detail={detail}
      onExplain={({ cause, text, file }) => explain.mutateAsync({ run, cause, explanation: text, file })}
      onExport={() => exportDay.mutate(run.id)}
    />
  );
}
