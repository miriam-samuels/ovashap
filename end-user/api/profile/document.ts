export const UPDATE_PROFILE_MUTATION = `
mutation UpdateProfile($input: ProfileUpdate!) {
  updateProfile(input: $input) {
    id
    firstName
    lastName
    phone
  }
}
`;

const ACTION_CODE_FIELDS = `
  id
  expiresAt
  resendAt
`;

export const REQUEST_EMAIL_CHANGE_MUTATION = `
mutation RequestEmailChange {
  requestEmailChange {${ACTION_CODE_FIELDS}}
}
`;

export const REQUEST_NEW_ACCOUNT_EMAIL_MUTATION = `
mutation RequestNewAccountEmail($input: NewAccountEmail!) {
  requestNewAccountEmail(input: $input) {${ACTION_CODE_FIELDS}}
}
`;

export const COMPLETE_EMAIL_CHANGE_MUTATION = `
mutation CompleteEmailChange($approvalToken: String!) {
  completeEmailChange(approvalToken: $approvalToken)
}
`;

export const VERIFY_ACCOUNT_ACTION_MUTATION = `
mutation VerifyAccountAction($input: VerifyAccountAction!) {
  verifyAccountAction(input: $input) {
    token
    expiresAt
  }
}
`;

export const RESEND_ACCOUNT_ACTION_MUTATION = `
mutation ResendAccountAction($id: ID!) {
  resendAccountAction(id: $id) {${ACTION_CODE_FIELDS}}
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

export const REVOKE_OTHER_SESSIONS_MUTATION = `
mutation RevokeOtherSessions {
  revokeOtherSessions
}
`;

export const CHANGE_TRANSACTION_PIN_MUTATION = `
mutation ChangeTransactionPin($input: ChangeTransactionPin!) {
  changeTransactionPin(input: $input)
}
`;

export const REQUEST_PIN_RECOVERY_MUTATION = `
mutation RequestPinRecovery($password: String!) {
  requestPinRecovery(password: $password) {${ACTION_CODE_FIELDS}}
}
`;

export const COMPLETE_PIN_RECOVERY_MUTATION = `
mutation CompletePinRecovery($input: FinishPinRecovery!) {
  completePinRecovery(input: $input)
}
`;
