const QUOTE_FIELDS = `
  id
  asset
  network
  destination
  grossUnits
  feeUnits
  netUnits
  simulated
  expiresAt
`;

export const PREPARE_CRYPTO_WITHDRAWAL_MUTATION = `
mutation PrepareCryptoWithdrawal($input: PrepareCryptoWithdrawal!) {
  prepareCryptoWithdrawal(input: $input) {${QUOTE_FIELDS}}
}
`;

export const CONFIRM_CRYPTO_WITHDRAWAL_MUTATION = `
mutation ConfirmCryptoWithdrawal($input: ConfirmCryptoWithdrawal!) {
  confirmCryptoWithdrawal(input: $input) {
    id
    status
    transactionHash
    createdAt
    quote {${QUOTE_FIELDS}}
  }
}
`;
