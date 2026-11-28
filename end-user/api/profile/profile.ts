"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearToken, fetcher } from "@/api/graphql-client";
import {
  ACTIVE_SESSIONS_QUERY,
  CHANGE_PASSWORD_MUTATION,
  CHANGE_TRANSACTION_PIN_MUTATION,
  COMPLETE_EMAIL_CHANGE_MUTATION,
  COMPLETE_PIN_RECOVERY_MUTATION,
  REQUEST_EMAIL_CHANGE_MUTATION,
  REQUEST_NEW_ACCOUNT_EMAIL_MUTATION,
  REQUEST_PIN_RECOVERY_MUTATION,
  RESEND_ACCOUNT_ACTION_MUTATION,
  REVOKE_OTHER_SESSIONS_MUTATION,
  UPDATE_PROFILE_MUTATION,
  VERIFY_ACCOUNT_ACTION_MUTATION,
} from "./document";
import type { APIError } from "@/types/api";

type ActionCode = { id: string; expiresAt: string; resendAt: string };

export type ActiveSession = { id: string; deviceLabel: string; ipAddress: string | null; current: boolean; lastSeenAt: string };

const verifyCode = async (id: string, code: string) =>
  (await fetcher<{ verifyAccountAction: { token: string } }>(VERIFY_ACCOUNT_ACTION_MUTATION, { input: { id, code } })).verifyAccountAction.token;

export const useResendCode = () =>
  useMutation<ActionCode, APIError, string>({
    mutationFn: async (id) => (await fetcher<{ resendAccountAction: ActionCode }>(RESEND_ACCOUNT_ACTION_MUTATION, { id })).resendAccountAction,
  });

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { firstName: string; lastName: string; phone: string }>({
    mutationFn: async (input) => {
      await fetcher(UPDATE_PROFILE_MUTATION, { input });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
};

export const useRequestEmailChange = () =>
  useMutation<ActionCode, APIError, void>({
    mutationFn: async () => (await fetcher<{ requestEmailChange: ActionCode }>(REQUEST_EMAIL_CHANGE_MUTATION)).requestEmailChange,
  });

export const useVerifyCurrentEmail = () =>
  useMutation<string, APIError, { actionId: string; code: string }>({ mutationFn: ({ actionId, code }) => verifyCode(actionId, code) });

export const useRequestNewEmail = () =>
  useMutation<ActionCode, APIError, { approvalToken: string; newEmail: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ requestNewAccountEmail: ActionCode }>(REQUEST_NEW_ACCOUNT_EMAIL_MUTATION, { input })).requestNewAccountEmail,
  });

export const useCompleteEmailChange = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { actionId: string; code: string }>({
    mutationFn: async ({ actionId, code }) => {
      await fetcher(COMPLETE_EMAIL_CHANGE_MUTATION, { approvalToken: await verifyCode(actionId, code) });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
};

export const useChangePassword = () =>
  useMutation<void, APIError, { currentPassword: string; newPassword: string }>({
    mutationFn: async (input) => {
      await fetcher(CHANGE_PASSWORD_MUTATION, { input });
    },
  });

export const useActiveSessions = () =>
  useQuery<ActiveSession[], APIError>({
    queryKey: ["sessions"],
    queryFn: async () => (await fetcher<{ activeSessions: ActiveSession[] }>(ACTIVE_SESSIONS_QUERY)).activeSessions,
  });

export const useRevokeOtherSessions = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, void>({
    mutationFn: async () => {
      await fetcher(REVOKE_OTHER_SESSIONS_MUTATION);
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  });
};

export const useChangePin = () =>
  useMutation<void, APIError, { currentPin: string; newPin: string }>({
    mutationFn: async (input) => {
      await fetcher(CHANGE_TRANSACTION_PIN_MUTATION, { input });
    },
  });

export const useRequestPinRecovery = () =>
  useMutation<ActionCode, APIError, string>({
    mutationFn: async (password) => (await fetcher<{ requestPinRecovery: ActionCode }>(REQUEST_PIN_RECOVERY_MUTATION, { password })).requestPinRecovery,
  });

export const useCompletePinRecovery = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { actionId: string; code: string; newPin: string }>({
    mutationFn: async ({ actionId, code, newPin }) => {
      await fetcher(COMPLETE_PIN_RECOVERY_MUTATION, { input: { approvalToken: await verifyCode(actionId, code), newPin } });
    },
    onSuccess: () => {
      clearToken();
      queryClient.clear();
    },
  });
};
