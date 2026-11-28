"use client";

import { useMutation } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import {
  BUSINESS_DASHBOARD_EXPORT_QUERY,
  CUSTOMER_DIRECTORY_EXPORT_QUERY,
  KYB_REVIEW_EXPORT_QUERY,
  MERCHANT_DIRECTORY_EXPORT_QUERY,
  PLATFORM_AUDIT_EXPORT_QUERY,
  TRANSACTION_EXPORT_QUERY,
  TREASURY_STATEMENT_EXPORT_QUERY,
} from "./document";
import { downloadText } from "@/lib/download";
import type { APIError } from "@/types/api";

const EXPORTS = {
  merchants: { query: MERCHANT_DIRECTORY_EXPORT_QUERY, field: "merchantDirectoryExport" },
  customers: { query: CUSTOMER_DIRECTORY_EXPORT_QUERY, field: "customerDirectoryExport" },
  verifications: { query: KYB_REVIEW_EXPORT_QUERY, field: "kybReviewExport" },
  activityLog: { query: PLATFORM_AUDIT_EXPORT_QUERY, field: "platformAuditExport" },
  transactions: { query: TRANSACTION_EXPORT_QUERY, field: "transactionExport" },
  treasury: { query: TREASURY_STATEMENT_EXPORT_QUERY, field: "treasuryStatementExport" },
  dashboard: { query: BUSINESS_DASHBOARD_EXPORT_QUERY, field: "businessDashboardExport" },
} as const;

export type ExportKind = keyof typeof EXPORTS;

export const useExport = () =>
  useMutation<void, APIError, { kind: ExportKind; filter?: Record<string, unknown> }>({
    mutationFn: async ({ kind, filter }) => {
      const { query, field } = EXPORTS[kind];
      const data = await fetcher<Record<string, { fileName: string; csv: string | null }>>(query, filter ? { filter } : {});
      const result = data[field];
      if (!result?.csv) throw new Error("Nothing to export.");
      downloadText(result.fileName, result.csv);
    },
  });
