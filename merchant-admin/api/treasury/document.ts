export const TREASURY_BALANCES_QUERY = `
query TreasuryBalances {
  treasuryBalances {
    asset
    network
    decimals
    spendableUnits
    inventoryUnits
    reservedUnits
    observationStatus
    observedAt
    simulated
  }
}
`;

const ALERT_SETTINGS_FIELDS = `
  version
  recipients
  lowFiat {
    NGN
    ZAR
  }
  largeWithdrawals {
    NGN
    ZAR
  }
  lowCrypto {
    asset
    network
    thresholdUnits
  }
  updatedAt
`;

export const TREASURY_ALERT_SETTINGS_QUERY = `
query TreasuryAlertSettings {
  treasuryAlertSettings {${ALERT_SETTINGS_FIELDS}}
}
`;

export const SET_TREASURY_ALERT_SETTINGS_MUTATION = `
mutation SetTreasuryAlertSettings($input: SetTreasuryAlertSettings!) {
  setTreasuryAlertSettings(input: $input) {${ALERT_SETTINGS_FIELDS}}
}
`;

export const TREASURY_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY = `
query TreasuryAdjustmentApprovalPayload($input: TreasuryAdjustmentDetails!) {
  treasuryAdjustmentApprovalPayload(input: $input)
}
`;

export const RECORD_TREASURY_ADJUSTMENT_MUTATION = `
mutation RecordTreasuryAdjustment($input: RecordTreasuryAdjustment!) {
  recordTreasuryAdjustment(input: $input) {
    id
    balanceAfterUnits
  }
}
`;

export const TREASURY_STATEMENT_QUERY = `
query TreasuryStatement($filter: TreasuryStatementFilter!, $first: Int) {
  treasuryStatement(filter: $filter, first: $first) {
    nodes {
      id
      createdAt
      currency
      type
      source
      reference
      reason
      actorName
      merchantName
      spendableDeltaUnits
      spendableAfterUnits
    }
    simulated
  }
}
`;

const PLATFORM_QUOTE_FIELDS = `
  id
  kind
  asset
  network
  decimals
  grossUnits
  feeUnits
  netUnits
  destination
  toAsset
  toNetwork
  toDecimals
  toUnits
  rate
  simulated
  expiresAt
`;

export const PREPARE_PLATFORM_CRYPTO_MUTATION = `
mutation PreparePlatformCrypto($input: PreparePlatformCrypto!) {
  preparePlatformCrypto(input: $input) {${PLATFORM_QUOTE_FIELDS}}
}
`;

export const PLATFORM_CRYPTO_APPROVAL_PAYLOAD_QUERY = `
query PlatformCryptoApprovalPayload($quoteId: ID!) {
  platformCryptoApprovalPayload(quoteId: $quoteId)
}
`;

export const CONFIRM_PLATFORM_CRYPTO_MUTATION = `
mutation ConfirmPlatformCrypto($input: ConfirmPlatformCrypto!) {
  confirmPlatformCrypto(input: $input) {
    id
    status
    lastError
  }
}
`;
