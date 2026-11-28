const RULE_FIELDS = `
  id
  asset
  network
  depositsEnabled
  tradingEnabled
  withdrawalsEnabled
`;

const ACCESS_FIELDS = `
  id
  routeId
  audience
  enabled
  depositsEnabled
  tradingEnabled
  withdrawalsEnabled
  minimumDepositOverrideUnits
  minimumWithdrawalOverrideUnits
  version
`;

export const CUSTOMER_MARKET_SELECTION_QUERY = `
query CustomerMarketSelection($merchantId: ID!) {
  customerMarketSelection(merchantId: $merchantId) {
    merchantId
    version
    routes {
      rule {${RULE_FIELDS}}
      access {${ACCESS_FIELDS}}
      platformEnabled
      holders
    }
  }
}
`;

export const SET_CUSTOMER_MARKET_SELECTION_MUTATION = `
mutation SetCustomerMarketSelection($input: SetCustomerMarketSelection!) {
  setCustomerMarketSelection(input: $input) {
    merchantId
    version
  }
}
`;

export const MERCHANT_WALLET_ACCESS_QUERY = `
query MerchantWalletAccess($merchantId: ID) {
  merchantWalletAccess(merchantId: $merchantId) {${ACCESS_FIELDS}}
}
`;

export const PLATFORM_WALLET_CATALOGUE_QUERY = `
query PlatformWalletCatalogue {
  platformWalletCatalogue {
    routes {
      id
      asset
      network
      enabled
      configured
    }
  }
}
`;

export const SET_WALLET_ACCESS_MUTATION = `
mutation SetWalletAccess($input: SetWalletAccess!) {
  setWalletAccess(input: $input) {${ACCESS_FIELDS}}
}
`;
