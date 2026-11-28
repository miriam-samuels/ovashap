const MERCHANT_FIELDS = `
  id
  slug
  name
  legalName
  country
  status
  primaryColor
  logoUrl
  faviconUrl
  autoApproveCustomers
  pageTitle
  tagline
  supportEmail
  supportReplyTime
`;

export const MY_MERCHANT_QUERY = `
query MyMerchant {
  myMerchant {${MERCHANT_FIELDS}}
}
`;

export const UPDATE_BRANDING_MUTATION = `
mutation UpdateBranding($input: Branding!) {
  updateBranding(input: $input) {${MERCHANT_FIELDS}}
}
`;

export const UPDATE_PROFILE_MUTATION = `
mutation UpdateProfile($input: ProfileUpdate!) {
  updateProfile(input: $input) {
    id
    phone
  }
}
`;

const TWO_FACTOR_FIELDS = `
  configured
  enabled
  method
  phoneLast4
  smsAvailable
  smsSimulated
  version
`;

export const TWO_FACTOR_STATE_QUERY = `
query TwoFactorState {
  twoFactorState {${TWO_FACTOR_FIELDS}}
}
`;

export const BEGIN_FACTOR_ENROLLMENT_MUTATION = `
mutation BeginFactorEnrollment($input: BeginFactorEnrollment!) {
  beginFactorEnrollment(input: $input) {
    id
    method
    secret
    otpauthUri
    phoneLast4
    expiresAt
    simulated
  }
}
`;

export const CONFIRM_FACTOR_ENROLLMENT_MUTATION = `
mutation ConfirmFactorEnrollment($input: FactorProof!) {
  confirmFactorEnrollment(input: $input) {${TWO_FACTOR_FIELDS}}
}
`;

export const CHANGE_PASSWORD_MUTATION = `
mutation ChangePassword($input: PasswordChange!) {
  changePassword(input: $input)
}
`;

export const ACTIVE_SESSIONS_QUERY = `
query ActiveSessions {
  activeSessions {
    id
    deviceLabel
    ipAddress
    current
    lastSeenAt
  }
}
`;

export const REVOKE_SESSION_MUTATION = `
mutation RevokeSession($id: ID!) {
  revokeSession(id: $id)
}
`;

export const REVOKE_OTHER_SESSIONS_MUTATION = `
mutation RevokeOtherSessions {
  revokeOtherSessions
}
`;

export const DISABLE_TWO_FACTOR_MUTATION = `
mutation DisableTwoFactor($approvalToken: String!) {
  disableTwoFactor(approvalToken: $approvalToken)
}
`;
