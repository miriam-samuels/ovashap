const POINT_METRICS = `
  metrics {
    metric
    asset
    decimals
    currentUnits
  }
`;

export const BUSINESS_DASHBOARD_QUERY = `
query BusinessDashboard($filter: BusinessDashboardFilter) {
  businessDashboard(filter: $filter) {
    period
    counts {
      totalCustomers
      activeCustomers
      pendingCustomers
      openChats
    }
    sales {
      count
      countChangeBasisPoints
      usdMinorUnits
      valueChangeBasisPoints
    }
    metrics {
      metric
      asset
      decimals
      currentUnits
      changeBasisPoints
    }
    bucket
    earnings {
      count
      usdMinorUnits
    }
    salesByCoin {
      asset
      decimals
      units
      usdMinorUnits
    }
    series {
      bucket
      customerSignups${POINT_METRICS}
    }
    previousSeries {
      bucket${POINT_METRICS}
    }
  }
}
`;

export const BUSINESS_DASHBOARD_EXPORT_QUERY = `
query BusinessDashboardExport($filter: BusinessDashboardFilter) {
  businessDashboardExport(filter: $filter) {
    fileName
    csv
  }
}
`;
