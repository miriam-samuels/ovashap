const ACTIVITY_FIELDS = `
  key
  id
  domain
  audience
  merchantId
  merchantName
  customerId
  customerName
  customerEmail
  financialStatus
  internalStatus
  isDisputed
  chatId
  chatStatus
  createdAt
  completedAt
  asset
  network
  decimals
  amountUnits
  toAsset
  toDecimals
  toUnits
  feeUnits
  netUnits
  simulated
`;

export const ACTIVITY_TRANSACTIONS_QUERY = `
query ActivityTransactions($filter: ActivityFilter, $first: Int) {
  activityTransactions(filter: $filter, first: $first) {
    nodes {${ACTIVITY_FIELDS}}
    totalCount
  }
}
`;

export const ACTIVITY_TRANSACTION_QUERY = `
query ActivityTransaction($key: String!) {
  activityTransaction(key: $key) {${ACTIVITY_FIELDS}
    customerRate
    address
    transactionHash
    bankName
    accountMasked
    accountName
    bankReference
    reference
    confirmations
    requiredConfirmations
    reason
  }
}
`;

export const ACTIVITY_TIMELINE_QUERY = `
query ActivityTimeline($key: String!) {
  activityTimeline(key: $key, first: 50) {
    nodes {
      id
      at
      title
      visibility
      internalKind
    }
  }
}
`;
