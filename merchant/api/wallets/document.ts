export const WALLET_BALANCES_QUERY = `
query WalletBalances {
  walletLedgerBalances {
    asset
    network
    bucket
    units
  }
  walletRouteRules {
    asset
    network
    decimals
    minimumDepositUnits
    minimumWithdrawalUnits
    depositsEnabled
    tradingEnabled
    withdrawalsEnabled
  }
}
`;

export const WALLET_LEDGER_QUERY = `
query WalletLedgerEntries($first: Int) {
  walletLedgerEntries(first: $first) {
    nodes {
      id
      journalId
      reference
      kind
      asset
      network
      bucket
      units
      createdAt
    }
  }
}
`;

const ADDRESS_FIELDS = `
  id
  asset
  network
  address
  status
  simulated
  funding {
    decimals
    minimumDepositUnits
  }
`;

export const CRYPTO_WALLET_ADDRESSES_QUERY = `
query CryptoWalletAddresses {
  cryptoWalletAddresses {${ADDRESS_FIELDS}}
}
`;

export const REQUEST_CRYPTO_DEPOSIT_ADDRESS_MUTATION = `
mutation RequestCryptoDepositAddress($input: CryptoDepositRoute!) {
  requestCryptoDepositAddress(input: $input) {${ADDRESS_FIELDS}}
}
`;

const FUNDING_FIELDS = `
  id
  currency
  status
  bankName
  accountNumber
  accountName
  branchCode
  simulated
`;

export const FIAT_FUNDING_ACCOUNTS_QUERY = `
query FiatFundingAccounts {
  fiatFundingAccounts {${FUNDING_FIELDS}}
}
`;

export const REQUEST_FIAT_FUNDING_ACCOUNT_MUTATION = `
mutation RequestFiatFundingAccount($input: RequestFiatFundingAccount!) {
  requestFiatFundingAccount(input: $input) {${FUNDING_FIELDS}}
}
`;

export const RECENT_FIAT_DESTINATIONS_QUERY = `
query RecentFiatDestinations($currency: String!) {
  recentFiatDestinations(currency: $currency) {
    bankCode
    bankName
    accountNumber
    accountName
    accountType
    lastUsedAt
  }
}
`;

export const RECENT_CRYPTO_DESTINATIONS_QUERY = `
query RecentCryptoWithdrawalDestinations($asset: String!, $network: String!) {
  recentCryptoWithdrawalDestinations(asset: $asset, network: $network) {
    address
    lastUsedAt
  }
}
`;

export const PREPARE_CRYPTO_WITHDRAWAL_MUTATION = `
mutation PrepareCryptoWithdrawal($input: PrepareCryptoWithdrawal!) {
  prepareCryptoWithdrawal(input: $input) {
    id
    asset
    network
    destination
    grossUnits
    feeUnits
    netUnits
    simulated
    expiresAt
  }
}
`;

export const PREPARE_FIAT_WITHDRAWAL_MUTATION = `
mutation PrepareFiatWithdrawal($input: PrepareFiatWithdrawal!) {
  prepareFiatWithdrawal(input: $input) {
    id
    currency
    source
    grossMinorUnits
    feeMinorUnits
    netMinorUnits
    bankName
    accountNumber
    accountName
    verification
    simulated
    expiresAt
  }
}
`;

export const PREPARE_WALLET_TRADE_MUTATION = `
mutation PrepareWalletTrade($input: PrepareWalletTrade!) {
  prepareWalletTrade(input: $input) {
    id
    source
    fromAsset
    toAsset
    fromUnits
    toUnits
    fromDecimals
    toDecimals
    simulated
  }
}
`;

export const CRYPTO_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY = `
query CryptoWithdrawalApprovalPayload($quoteId: ID!) {
  cryptoWithdrawalApprovalPayload(quoteId: $quoteId)
}
`;

export const FIAT_WITHDRAWAL_APPROVAL_PAYLOAD_QUERY = `
query FiatWithdrawalApprovalPayload($quoteId: ID!) {
  fiatWithdrawalApprovalPayload(quoteId: $quoteId)
}
`;

export const WALLET_TRADE_APPROVAL_PAYLOAD_QUERY = `
query WalletTradeApprovalPayload($quoteId: ID!) {
  walletTradeApprovalPayload(quoteId: $quoteId)
}
`;

export const CONFIRM_CRYPTO_WITHDRAWAL_MUTATION = `
mutation ConfirmCryptoWithdrawal($input: ConfirmCryptoWithdrawal!) {
  confirmCryptoWithdrawal(input: $input) {
    id
    status
  }
}
`;

export const CONFIRM_FIAT_WITHDRAWAL_MUTATION = `
mutation ConfirmFiatWithdrawal($input: ConfirmFiatWithdrawal!) {
  confirmFiatWithdrawal(input: $input) {
    id
    status
  }
}
`;

export const CONFIRM_WALLET_TRADE_MUTATION = `
mutation ConfirmWalletTrade($input: ConfirmWalletTrade!) {
  confirmWalletTrade(input: $input) {
    id
  }
}
`;
