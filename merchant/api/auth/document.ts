export const BEGIN_LOGIN_MUTATION = `
mutation BeginLogin($input: BeginLogin!) {
  beginLogin(input: $input) {
    requiresCode
    challenge {
      id
      expiresAt
      resendAt
    }
    session {
      token
      merchantSlug
    }
    deviceToken
  }
}
`;

export const COMPLETE_LOGIN_MUTATION = `
mutation CompleteLogin($input: CodeProof!) {
  completeLogin(input: $input) {
    requiresCode
    challenge {
      id
      expiresAt
      resendAt
    }
    session {
      token
      merchantSlug
    }
    deviceToken
  }
}
`;

export const RESEND_LOGIN_CODE_MUTATION = `
mutation ResendLoginCode($challengeId: ID!) {
  resendLoginCode(challengeId: $challengeId) {
    id
    expiresAt
    resendAt
  }
}
`;

export const LOGOUT_MUTATION = `
mutation Logout {
  logout
}
`;

export const ME_QUERY = `
query Me {
  me {
    id
    email
    firstName
    lastName
    phone
    role
    merchantId
    status
    statusReason
    approved
    emailVerified
    emailVerificationRequired
    createdAt
  }
  myMerchant {
    id
    slug
    name
    status
    statusReason
    logoUrl
    primaryColor
  }
}
`;
