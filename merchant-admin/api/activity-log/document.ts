export const PLATFORM_AUDIT_LOG_QUERY = `
query PlatformAuditLog($filter: PlatformAuditFilter, $first: Int) {
  platformAuditLog(filter: $filter, first: $first) {
    nodes {
      key
      createdAt
      source
      actorId
      actorRole
      actorName
      merchantId
      action
      target
      reason
      ipAddress
      systemTransition
      merchantMoneyMove
      simulated
      before {
        field
        value
      }
      after {
        field
        value
      }
    }
    totalCount
  }
}
`;
