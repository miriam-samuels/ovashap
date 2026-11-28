const MERCHANT_FIELDS = `
  id
  slug
  name
  legalName
  country
  status
  statusReason
  statusChangedAt
  createdAt
  primaryColor
  logoUrl
  supportEmail
  autoApproveCustomers
  directoryPayoutCurrencies
  directoryContacts {
    id
    firstName
    lastName
    email
    phone
  }
`;

export const MERCHANT_DIRECTORY_QUERY = `
query MerchantDirectory($filter: DirectoryFilter) {
  merchantDirectory(filter: $filter) {
    nodes {${MERCHANT_FIELDS}
      directoryFinance {
        simulated
        customerCount
        completedSales
        usdMinorUnits
      }
    }
    totalCount
    statusCounts {
      status
      count
    }
  }
}
`;

export const MERCHANT_ACCOUNT_QUERY = `
query MerchantAccount($id: ID!) {
  merchantAccount(id: $id) {
    merchant {${MERCHANT_FIELDS}}
    simulated
    from
    to
    customerCount
    openChats
    balances {
      id
      asset
      network
      bucket
      units
      decimals
      simulated
    }
    metrics {
      metric
      asset
      network
      decimals
      units
      count
      usdMinorUnits
    }
    series {
      day
      audience
      asset
      count
      usdMinorUnits
    }
  }
}
`;

export const CHANGE_MERCHANT_STATUS_MUTATION = `
mutation ChangeMerchantStatus($input: MerchantStatusUpdate!) {
  changeMerchantStatus(input: $input) {
    id
    status
    statusReason
  }
}
`;

const SIGNUP_LINK_FIELDS = `
  id
  version
  createdAt
  active
  applicationCount
  signupPath
  url
`;

export const MERCHANT_SIGNUP_LINK_QUERY = `
query MerchantSignupLink {
  merchantSignupLink {${SIGNUP_LINK_FIELDS}}
}
`;

export const ROTATE_MERCHANT_SIGNUP_LINK_MUTATION = `
mutation RotateMerchantSignupLink($input: RotateMerchantSignupLink!) {
  rotateMerchantSignupLink(input: $input) {${SIGNUP_LINK_FIELDS}}
}
`;
