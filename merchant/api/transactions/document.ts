const ACTIVITY_FIELDS = `
  key
  id
  domain
  customerId
  customerName
  customerEmail
  financialStatus
  isDisputed
  chatId
  chatStatus
  createdAt
  asset
  network
  decimals
  amountUnits
  toAsset
  toDecimals
  toUnits
  feeUnits
  customerRate
  markupMinorUnits
  earnedMarkupMinorUnits
`;

export const ACTIVITY_TRANSACTIONS_QUERY = `
query ActivityTransactions($filter: ActivityFilter, $first: Int, $after: String) {
  activityTransactions(filter: $filter, first: $first, after: $after) {
    nodes {${ACTIVITY_FIELDS}}
    totalCount
    hasMore
    nextCursor
  }
}
`;

export const ACTIVITY_TRANSACTION_QUERY = `
query ActivityTransaction($key: String!) {
  activityTransaction(key: $key) {${ACTIVITY_FIELDS}
    address
    transactionHash
    bankName
    accountMasked
    accountName
    bankReference
    reference
    confirmations
    requiredConfirmations
    baseMinorUnits
    reason
  }
}
`;

export const ACTIVITY_TIMELINE_QUERY = `
query ActivityTimeline($key: String!) {
  activityTimeline(key: $key) {
    nodes {
      id
      at
      title
      visibility
    }
  }
}
`;
