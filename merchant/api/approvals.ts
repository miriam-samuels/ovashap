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

export type ApprovalAction = "CRYPTO_WITHDRAWAL" | "FIAT_WITHDRAWAL" | "WALLET_TRADE" | "REPLACE_2FA" | "DISABLE_2FA";

const sent = new Map<string, string>();
const keyOf = (action: ApprovalAction, payload: string) => `${action}\n${payload}`;

export async function sendApprovalCode(action: ApprovalAction, payload: string) {
  const { requestActionApproval: challenge } = await fetcher<{ requestActionApproval: { id: string } }>(REQUEST_ACTION_APPROVAL_MUTATION, {
    input: { action, payload },
  });
  sent.set(keyOf(action, payload), challenge.id);
}

export async function approvalToken(action: ApprovalAction, payload: string, code: string) {
  const key = keyOf(action, payload);
  let id = sent.get(key);
  if (!id) {
    const { requestActionApproval: challenge } = await fetcher<{ requestActionApproval: { id: string } }>(REQUEST_ACTION_APPROVAL_MUTATION, {
      input: { action, payload },
    });
    id = challenge.id;
  }
  const { verifyActionApproval } = await fetcher<{ verifyActionApproval: { token: string } }>(VERIFY_ACTION_APPROVAL_MUTATION, {
    input: { id, code },
  });
  sent.delete(key);
  return verifyActionApproval.token;
}
