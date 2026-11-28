"use client";

import { useMerchant } from "@/components/providers/merchant-provider";
import { useMutation } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import { fetcher } from "@/api/graphql-client";
import { APIError } from "@/types/api";

const REQUEST_PASSWORD_RECOVERY_MUTATION = `
mutation RequestPasswordRecovery($input: RecoveryIdentity!) {
  requestPasswordRecovery(input: $input) {
    id
  }
}
`;

const RESEND_ACCOUNT_ACTION_MUTATION = `
mutation ResendAccountAction($id: ID!) {
  resendAccountAction(id: $id) {
    id
  }
}
`;

const VERIFY_ACCOUNT_ACTION_MUTATION = `
mutation VerifyAccountAction($input: VerifyAccountAction!) {
  verifyAccountAction(input: $input) {
    token
  }
}
`;

const COMPLETE_PASSWORD_RECOVERY_MUTATION = `
mutation CompletePasswordRecovery($input: FinishPasswordRecovery!) {
  completePasswordRecovery(input: $input)
}
`;

const KEY = "ovashap-recovery";

type Recovery = { email: string; challengeId: string; token?: string };

const save = (recovery: Recovery) => sessionStorage.setItem(KEY, JSON.stringify(recovery));
const read = (): Recovery => {
  const saved = sessionStorage.getItem(KEY);
  if (!saved) throw new APIError("Start again: enter your email to get a new code.");
  return JSON.parse(saved) as Recovery;
};

export const useRecoveryEmail = () => {
  const saved = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(KEY),
    () => null,
  );
  return saved ? (JSON.parse(saved) as Recovery).email : null;
};

export const useRequestPasswordRecovery = () => {
  const { slug } = useMerchant();
  return useMutation<void, APIError, string>({
    mutationFn: async (email) => {
      const data = await fetcher<{ requestPasswordRecovery: { id: string } }>(REQUEST_PASSWORD_RECOVERY_MUTATION, {
        input: { email: email.trim(), role: "CUSTOMER", merchantSlug: slug },
      });
      save({ email: email.trim(), challengeId: data.requestPasswordRecovery.id });
    },
  });
};

export const useResendRecoveryCode = () =>
  useMutation<void, APIError, void>({
    mutationFn: async () => {
      const recovery = read();
      const data = await fetcher<{ resendAccountAction: { id: string } }>(RESEND_ACCOUNT_ACTION_MUTATION, { id: recovery.challengeId });
      save({ ...recovery, challengeId: data.resendAccountAction.id });
    },
  });

export const useVerifyRecoveryCode = () =>
  useMutation<void, APIError, string>({
    mutationFn: async (code) => {
      const recovery = read();
      const data = await fetcher<{ verifyAccountAction: { token: string } }>(VERIFY_ACCOUNT_ACTION_MUTATION, {
        input: { id: recovery.challengeId, code },
      });
      save({ ...recovery, token: data.verifyAccountAction.token });
    },
  });

export const useCompletePasswordRecovery = () =>
  useMutation<void, APIError, string>({
    mutationFn: async (newPassword) => {
      const { token } = read();
      if (!token) throw new APIError("Enter the code from your email first.");
      await fetcher(COMPLETE_PASSWORD_RECOVERY_MUTATION, { input: { approvalToken: token, newPassword } });
      sessionStorage.removeItem(KEY);
    },
  });
