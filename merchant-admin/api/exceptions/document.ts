export const CRYPTO_DEPOSIT_OPERATIONS_QUERY = `
query CryptoDepositOperations($filter: CryptoDepositOperationsFilter, $first: Int) {
  cryptoDepositOperations(filter: $filter, first: $first) {
    nodes {
      receipt {
        id
        asset
        network
        transactionHash
        amountUnits
        status
        createdAt
      }
      audience
      merchantName
      ownerName
      decimals
      evidenceId
      canRecover
      canMarkUnrecoverable
    }
  }
}
`;

export const PREVIEW_CRYPTO_RECOVERY_QUERY = `
query PreviewCryptoRecovery($input: CryptoRecoveryRequest!) {
  previewCryptoRecovery(input: $input) {
    alreadyRecorded
    approvalPayload
  }
}
`;

export const CREDIT_RECOVERED_CRYPTO_RECEIPT_MUTATION = `
mutation CreditRecoveredCryptoReceipt($input: CreditCryptoRecovery!) {
  creditRecoveredCryptoReceipt(input: $input) {
    id
    status
  }
}
`;

export const MARK_CRYPTO_RECEIPT_UNRECOVERABLE_MUTATION = `
mutation MarkCryptoReceiptUnrecoverable($input: UnrecoverableCryptoReceipt!) {
  markCryptoReceiptUnrecoverable(input: $input) {
    id
    status
  }
}
`;

export const PAYOUT_OPERATIONS_QUERY = `
query PayoutOperations($filter: PayoutOperationsFilter, $first: Int) {
  payoutOperations(filter: $filter, first: $first) {
    nodes {
      key
      id
      source
      status
      merchantName
      subjectName
      currency
      netMinorUnits
      bankName
      accountNumber
      createdAt
      failureReason
      canSettleManually
      simulated
    }
  }
}
`;

export const SETTLE_MANUAL_SALE_PAYOUT_MUTATION = `
mutation SettleManualSalePayout($input: ManualSalePayout!) {
  settleManualSalePayout(input: $input) {
    id
    status
  }
}
`;

export const SETTLE_MANUAL_FIAT_WITHDRAWAL_MUTATION = `
mutation SettleManualFiatWithdrawal($input: ManualFiatWithdrawal!) {
  settleManualFiatWithdrawal(input: $input) {
    id
    status
  }
}
`;
