const CUSTOMER_FIELDS = `
  id
  firstName
  lastName
  email
  phone
  status
  statusReason
  statusChangedAt
  createdAt
  lastActiveAt
`;

export const CUSTOMER_DIRECTORY_QUERY = `
query CustomerDirectory($filter: DirectoryFilter) {
  customerDirectory(filter: $filter) {
    nodes {${CUSTOMER_FIELDS}
      directoryFinance {
        completedSales
        payouts {
          currency
          minorUnits
        }
        balances {
          asset
          network
          bucket
          units
          decimals
        }
      }
    }
    hasNextPage
    endCursor
    totalCount
    statusCounts {
      status
      count
    }
  }
}
`;

export const CUSTOMER_ACCOUNT_QUERY = `
query CustomerAccount($id: ID!) {
  customerAccount(id: $id) {
    customer {${CUSTOMER_FIELDS}}
    completedSales
    cryptoSold {
      asset
      network
      decimals
      units
    }
    payouts {
      currency
      minorUnits
    }
    balances {
      asset
      network
      bucket
      units
      decimals
    }
    bankAccounts {
      currency
      bankName
      accountLastFour
    }
  }
}
`;

export const CHANGE_CUSTOMER_STATUSES_MUTATION = `
mutation ChangeCustomerStatuses($input: CustomerStatusUpdate!) {
  changeCustomerStatuses(input: $input) {
    id
    status
  }
}
`;
