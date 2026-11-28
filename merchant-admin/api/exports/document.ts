export const MERCHANT_DIRECTORY_EXPORT_QUERY = `
query MerchantDirectoryExport($filter: DirectoryFilter) {
  merchantDirectoryExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const CUSTOMER_DIRECTORY_EXPORT_QUERY = `
query CustomerDirectoryExport($filter: DirectoryFilter) {
  customerDirectoryExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const KYB_REVIEW_EXPORT_QUERY = `
query KybReviewExport($filter: KybReviewFilter) {
  kybReviewExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const PLATFORM_AUDIT_EXPORT_QUERY = `
query PlatformAuditExport($filter: PlatformAuditFilter) {
  platformAuditExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const TRANSACTION_EXPORT_QUERY = `
query TransactionExport($filter: ActivityFilter) {
  transactionExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const TREASURY_STATEMENT_EXPORT_QUERY = `
query TreasuryStatementExport($filter: TreasuryStatementFilter!) {
  treasuryStatementExport(filter: $filter) {
    fileName
    csv
  }
}
`;

export const BUSINESS_DASHBOARD_EXPORT_QUERY = `
query BusinessDashboardExport($filter: BusinessDashboardFilter) {
  businessDashboardExport(filter: $filter) {
    fileName
    csv
  }
}
`;
