const DESTINATION_FIELDS = `
  id
  kind
  currency
  asset
  network
  label
  bankCode
  bankName
  accountName
  accountLastFour
  accountType
  address
  verification
  simulated
`;

export const SAVED_DESTINATIONS_QUERY = `
query SavedDestinations($kind: DestinationKind) {
  savedDestinations(kind: $kind) {${DESTINATION_FIELDS}
    active
  }
}
`;

export const PREPARE_BANK_DESTINATION_MUTATION = `
mutation PrepareBankDestination($input: PrepareBankDestination!) {
  prepareBankDestination(input: $input) {${DESTINATION_FIELDS}
    expiresAt
  }
}
`;

export const PREPARE_CRYPTO_DESTINATION_MUTATION = `
mutation PrepareCryptoDestination($input: PrepareCryptoDestination!) {
  prepareCryptoDestination(input: $input) {${DESTINATION_FIELDS}
    expiresAt
  }
}
`;

const ACTION_CODE_FIELDS = `
  id
  expiresAt
  resendAt
`;

export const REQUEST_DESTINATION_SAVE_MUTATION = `
mutation RequestDestinationSave($input: RequestDestinationSave!) {
  requestDestinationSave(input: $input) {${ACTION_CODE_FIELDS}}
}
`;

export const RESEND_ACCOUNT_ACTION_MUTATION = `
mutation ResendAccountAction($id: ID!) {
  resendAccountAction(id: $id) {${ACTION_CODE_FIELDS}}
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

export const COMPLETE_DESTINATION_SAVE_MUTATION = `
mutation CompleteDestinationSave($input: CompleteDestinationSave!) {
  completeDestinationSave(input: $input) {${DESTINATION_FIELDS}
    active
  }
}
`;

export const RENAME_SAVED_CRYPTO_DESTINATION_MUTATION = `
mutation RenameSavedCryptoDestination($input: RenameSavedCryptoDestination!) {
  renameSavedCryptoDestination(input: $input) {
    id
    label
  }
}
`;

export const REMOVE_SAVED_DESTINATION_MUTATION = `
mutation RemoveSavedDestination($id: ID!) {
  removeSavedDestination(id: $id)
}
`;
