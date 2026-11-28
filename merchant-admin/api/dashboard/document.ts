const METRIC_FIELDS = `
  metric
  audience
  asset
  decimals
  currentUnits
  usdMinorUnits
`;

const SALES_FIELDS = `
  count
  previousCount
  usdMinorUnits
  averageUsdMinorUnits
  countChangeBasisPoints
  valueChangeBasisPoints
`;

export const BUSINESS_DASHBOARD_QUERY = `
query BusinessDashboard($filter: BusinessDashboardFilter) {
  businessDashboard(filter: $filter) {
    period
    from
    to
    simulated
    counts {
      totalCustomers
      activeCustomers
      pendingCustomers
      newCustomers
      openChats
      escalatedChats
      activeMerchants
      pendingMerchants
      suspendedMerchants
      exceptions
      pendingKybReviews
    }
    sales {${SALES_FIELDS}}
    payouts {${SALES_FIELDS}}
    cryptoWithdrawals {${SALES_FIELDS}}
    metrics {${METRIC_FIELDS}}
    salesByCoin {
      asset
      decimals
      units
      count
      usdMinorUnits
      shareBasisPoints
    }
    series {
      bucket
      customerSignups
      metrics {${METRIC_FIELDS}}
    }
    topMerchants {
      merchantId
      name
      count
      usdMinorUnits
    }
  }
}
`;

export const TREASURY_BALANCES_QUERY = `
query TreasuryBalances {
  treasuryBalances {
    asset
    network
    decimals
    spendableUnits
    reservedUnits
    observationStatus
    simulated
  }
}
`;
