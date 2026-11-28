"use client";

import { useSyncExternalStore } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { clearToken, fetcher, getToken, setToken } from "@/api/graphql-client";
import {
  BEGIN_LOGIN_MUTATION,
  COMPLETE_LOGIN_MUTATION,
  LOGOUT_MUTATION,
  ME_QUERY,
  RESEND_LOGIN_CODE_MUTATION,
} from "./document";
import type { AuthChallenge, LoginInput, LoginResult, MyMerchant, Role, User } from "@/types/auth";
import { APIError } from "@/types/api";

const ROLE: Role = "MERCHANT";

const DEVICE_KEY = "ovashap-device";

const saveSession = (result: LoginResult) => {
  if (result.session) setToken(result.session.token);
  if (result.deviceToken) localStorage.setItem(DEVICE_KEY, result.deviceToken);
};

const PENDING_KEY = "ovashap-login";

export type PendingLogin = { challengeId: string; email: string };

const savePendingLogin = (pending: PendingLogin) => sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));

const readPendingLogin = (): PendingLogin => {
  const saved = sessionStorage.getItem(PENDING_KEY);
  if (!saved) throw new APIError("Your sign-in has expired. Enter your email and password again.");
  return JSON.parse(saved) as PendingLogin;
};

export const usePendingLogin = (): PendingLogin | null => {
  const saved = useSyncExternalStore(
    () => () => {},
    () => sessionStorage.getItem(PENDING_KEY),
    () => null,
  );
  return saved ? (JSON.parse(saved) as PendingLogin) : null;
};

const fetchMe = async () => {
  if (!getToken()) return null;
  const data = await fetcher<{ me: Omit<User, "merchant"> | null; myMerchant: MyMerchant | null }>(ME_QUERY);
  return data.me && { ...data.me, merchant: data.myMerchant };
};

export const useMe = () => {
  return useQuery<User | null, APIError>({
    queryKey: ["me"],
    queryFn: fetchMe,
  });
};

export type SignInResult = LoginResult & { user: User | null };

export const useBeginLogin = () => {
  const queryClient = useQueryClient();
  return useMutation<SignInResult, APIError, LoginInput>({
    mutationFn: async (input) => {
      const deviceToken = localStorage.getItem(DEVICE_KEY) ?? undefined;
      const data = await fetcher<{ beginLogin: LoginResult }>(BEGIN_LOGIN_MUTATION, {
        input: { ...input, role: ROLE, deviceToken },
      });
      const result = data.beginLogin;
      saveSession(result);
      if (result.requiresCode && result.challenge) {
        savePendingLogin({ challengeId: result.challenge.id, email: input.email });
      }
      const user = result.session ? await fetchMe() : null;
      queryClient.setQueryData(["me"], user);
      return { ...result, user };
    },
  });
};

export const useCompleteLogin = () => {
  const queryClient = useQueryClient();
  return useMutation<SignInResult, APIError, string>({
    mutationFn: async (code) => {
      const { challengeId } = readPendingLogin();
      const data = await fetcher<{ completeLogin: LoginResult }>(COMPLETE_LOGIN_MUTATION, {
        input: { challengeId, code },
      });
      saveSession(data.completeLogin);
      if (data.completeLogin.session) sessionStorage.removeItem(PENDING_KEY);
      const user = await fetchMe();
      queryClient.setQueryData(["me"], user);
      return { ...data.completeLogin, user };
    },
  });
};

export const useResendLoginCode = () => {
  return useMutation<AuthChallenge, APIError, void>({
    mutationFn: async () => {
      const pending = readPendingLogin();
      const data = await fetcher<{ resendLoginCode: AuthChallenge }>(RESEND_LOGIN_CODE_MUTATION, {
        challengeId: pending.challengeId,
      });
      savePendingLogin({ ...pending, challengeId: data.resendLoginCode.id });
      return data.resendLoginCode;
    },
  });
};

export const useLogout = () => {
  const queryClient = useQueryClient();
  return useMutation<boolean, APIError, void>({
    mutationFn: async () => {
      const data = await fetcher<{ logout: boolean }>(LOGOUT_MUTATION);
      return data.logout;
    },
    onSettled: () => {
      clearToken();
      queryClient.clear();
    },
  });
};
