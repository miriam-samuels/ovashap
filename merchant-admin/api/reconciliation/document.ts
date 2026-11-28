const RUN_FIELDS = `
  id
  day
  asset
  network
  decimals
  status
  simulated
  openingUnits
  inflowUnits
  outflowUnits
  expectedUnits
  customerUnits
  merchantUnits
  platformUnits
  mainUnits
  unsweptUnits
  actualUnits
  differenceUnits
  unmatchedLedger
  unmatchedProvider
  createdAt
  decisionVersion
  decision {
    id
    version
    action
    cause
    explanation
    actorId
    createdAt
    attachments {
      id
      name
      mime
      size
      downloadPath
    }
  }
`;

export const RECONCILIATIONS_QUERY = `
query Reconciliations($first: Int) {
  reconciliations(first: $first) {${RUN_FIELDS}}
}
`;

export const RECONCILIATION_QUERY = `
query Reconciliation($id: ID!) {
  reconciliation(id: $id) {${RUN_FIELDS}}
}
`;

export const RECONCILIATION_LINES_QUERY = `
query ReconciliationLines($runId: ID!, $unmatchedOnly: Boolean) {
  reconciliationLines(runId: $runId, unmatchedOnly: $unmatchedOnly, first: 100) {
    id
    source
    reference
    occurredAt
    units
    description
    matched
  }
}
`;

export const PREPARE_RECONCILIATION_ATTACHMENT_MUTATION = `
mutation PrepareReconciliationAttachment($input: PrepareReconciliationAttachment!) {
  prepareReconciliationAttachment(input: $input) {
    id
    uploadPath
  }
}
`;

export const DECIDE_RECONCILIATION_MUTATION = `
mutation DecideReconciliation($input: DecideReconciliation!) {
  decideReconciliation(input: $input) {
    id
    version
  }
}
`;

export const RECONCILIATION_EXPORT_QUERY = `
query ReconciliationExport($runId: ID!) {
  reconciliationExport(runId: $runId) {
    fileName
    csv
  }
}
`;
