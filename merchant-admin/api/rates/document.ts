const BASE_RATE_FIELDS = `
  id
  merchantId
  asset
  currency
  rate
  version
`;

export const ADMIN_PRICING_QUERY = `
query AdminPricing($merchantId: ID) {
  adminPricing(merchantId: $merchantId) {
    merchantId
    rates {${BASE_RATE_FIELDS}}
    minimums {
      asset
      amount
      version
    }
  }
}
`;

export const SET_BASE_RATE_MUTATION = `
mutation SetBaseRate($input: SetBaseRate!) {
  setBaseRate(input: $input) {
    baseRate {${BASE_RATE_FIELDS}}
    affectedMerchants
  }
}
`;

export const RESET_MERCHANT_BASE_RATE_MUTATION = `
mutation ResetMerchantBaseRate($input: ResetBaseRate!) {
  resetMerchantBaseRate(input: $input) {
    baseRate {${BASE_RATE_FIELDS}}
    affectedMerchants
  }
}
`;

export const SET_SALE_MINIMUM_MUTATION = `
mutation SetSaleMinimum($input: SetSaleMinimum!) {
  setSaleMinimum(input: $input) {
    asset
    amount
    version
  }
}
`;

export const ADMIN_PRICING_HISTORY_QUERY = `
query AdminPricingHistory($filter: AdminPricingHistoryFilter!) {
  adminPricingHistory(filter: $filter) {
    nodes {
      id
      createdAt
      action
      scope
      merchantId
      merchantName
      asset
      currency
      oldRate
      newRate
    }
  }
}
`;

export const ADMIN_WALLET_TRADE_RATES_QUERY = `
query AdminWalletTradeRates {
  adminWalletTradeRates {
    wallet {
      id
      fromAsset
      toAsset
      rate
      rateBaseAsset
      rateQuoteAsset
      rateSource
      rateVersion
      baseRateVersion
    }
    updatedAt
    defaultRate
    defaultBaseAsset
    defaultQuoteAsset
    defaultVersion
  }
}
`;

export const SET_WALLET_TRADE_RATE_MUTATION = `
mutation SetWalletTradeRate($input: SetWalletTradeRate!) {
  setWalletTradeRate(input: $input) {
    id
    version
    rate
  }
}
`;
