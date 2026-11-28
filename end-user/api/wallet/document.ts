export const WALLET_QUERY = `
query Wallet {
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
    confirmations
    depositsEnabled
    tradingEnabled
    withdrawalsEnabled
  }
  customerSaleMarkets {
    asset
    network
    decimals
    currency
    customerRate
    minimumCryptoAmount
    simulated
  }
}
`;

export const ACTIVITY_QUERY = `
query ActivityTransactions($filter: ActivityFilter, $first: Int) {
  activityTransactions(filter: $filter, first: $first) {
    nodes {
      key
      id
      domain
      financialStatus
      displayStatus
      isDisputed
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
    }
  }
}
`;

export const ACTIVITY_DETAIL_QUERY = `
query ActivityTransaction($key: String!) {
  activityTransaction(key: $key) {
    key
    completedAt
    simulated
    address
    transactionHash
    bankName
    accountMasked
    accountName
    confirmations
    requiredConfirmations
    reason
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
    requiredConfirmations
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

const QUOTE_FIELDS = `
  id
  asset
  network
  decimals
  cryptoUnits
  currency
  payoutMinorUnits
  customerRate
  bankName
  accountNumber
  accountName
  simulated
`;

export const PREPARE_CUSTOMER_SALE_MUTATION = `
mutation PrepareCustomerSale($input: PrepareCustomerSale!) {
  prepareCustomerSale(input: $input) {${QUOTE_FIELDS}}
}
`;

export const CONFIRM_CUSTOMER_SALE_MUTATION = `
mutation ConfirmCustomerSale($input: ConfirmCustomerSale!) {
  confirmCustomerSale(input: $input) {
    id
    status
    createdAt
    quote {${QUOTE_FIELDS}}
  }
}
`;
