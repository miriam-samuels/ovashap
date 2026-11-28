"use client";

import { fetcher } from "@/api/graphql-client";

const REQUEST_ACTION_APPROVAL_MUTATION = `
mutation RequestActionApproval($input: ActionApprovalRequest!) {
  requestActionApproval(input: $input) {
    id
    method
  }
}
`;

const VERIFY_ACTION_APPROVAL_MUTATION = `
mutation VerifyActionApproval($input: FactorProof!) {
  verifyActionApproval(input: $input) {
    token
  }
}
`;

export type ApprovalAction =
  | "CRYPTO_WITHDRAWAL"
  | "FIAT_WITHDRAWAL"
  | "WALLET_TRADE"
  | "REPLACE_2FA"
  | "DISABLE_2FA"
  | "WALLET_ADJUSTMENT"
  | "TREASURY_ADJUSTMENT"
  | "MANUAL_SALE_PAYOUT"
  | "MANUAL_FIAT_WITHDRAWAL"
  | "CRYPTO_RECOVERY"
  | "PLATFORM_CRYPTO";

export async function approvalToken(action: ApprovalAction, payload: string, code: string) {
  const { requestActionApproval: challenge } = await fetcher<{ requestActionApproval: { id: string } }>(REQUEST_ACTION_APPROVAL_MUTATION, {
    input: { action, payload },
  });
  const { verifyActionApproval } = await fetcher<{ verifyActionApproval: { token: string } }>(VERIFY_ACTION_APPROVAL_MUTATION, {
    input: { id: challenge.id, code },
  });
  return verifyActionApproval.token;
}
