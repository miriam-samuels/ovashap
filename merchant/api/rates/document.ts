const CHANGE_FIELDS = `
  id
  asset
  currency
  source
  oldBaseRate
  newBaseRate
  oldCustomerRate
  newCustomerRate
  legacy
  createdAt
`;

export const MY_MERCHANT_PRICING_QUERY = `
query MyMerchantPricing {
  myMerchantPricing {
    asset
    currency
    baseRate {
      id
      rate
      version
    }
    customerRate
    version
    lastChange {${CHANGE_FIELDS}}
  }
}
`;

export const MY_MERCHANT_PRICING_HISTORY_QUERY = `
query MyMerchantPricingHistory($filter: MerchantPricingHistoryFilter!) {
  myMerchantPricingHistory(filter: $filter) {
    nodes {${CHANGE_FIELDS}}
    totalCount
  }
}
`;

export const SET_MERCHANT_RATE_MUTATION = `
mutation SetMerchantRate($input: SetMerchantRate!) {
  setMerchantRate(input: $input) {
    asset
    currency
    customerRate
    version
  }
}
`;

export const WALLET_TRADE_RATES_QUERY = `
query WalletTradeRates {
  walletTradeRates {
    id
    fromAsset
    toAsset
    rate
    rateNumerator
    rateDenominator
  }
}
`;
