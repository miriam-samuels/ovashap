const QUOTE_FIELDS = `
  id
  merchantId
  type
  asset
  amount
  amountUnits
  decimals
  reason
  reference
  simulated
  createdAt
`;

export const PREPARE_WALLET_ADJUSTMENT_MUTATION = `
mutation PrepareWalletAdjustment($input: PrepareWalletAdjustment!) {
  prepareWalletAdjustment(input: $input) {${QUOTE_FIELDS}}
}
`;

export const WALLET_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY = `
query WalletAdjustmentApprovalPayload($quoteId: ID!) {
  walletAdjustmentApprovalPayload(quoteId: $quoteId)
}
`;

export const CONFIRM_WALLET_ADJUSTMENT_MUTATION = `
mutation ConfirmWalletAdjustment($input: ConfirmWalletAdjustment!) {
  confirmWalletAdjustment(input: $input) {
    id
    balanceAfterUnits
    createdAt
  }
}
`;

export const FIAT_FUNDING_ACCOUNTS_QUERY = `
query FiatFundingAccounts($merchantId: ID) {
  fiatFundingAccounts(merchantId: $merchantId) {
    id
    currency
    status
    bankName
    accountNumber
    accountName
    branchCode
    simulated
  }
}
`;

export const WALLET_ADJUSTMENTS_QUERY = `
query WalletAdjustments($merchantId: ID, $first: Int) {
  walletAdjustments(merchantId: $merchantId, first: $first) {
    id
    quote {${QUOTE_FIELDS}}
    balanceBeforeUnits
    balanceAfterUnits
    createdAt
  }
}
`;
