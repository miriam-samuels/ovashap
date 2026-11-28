"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalToken, sendApprovalCode } from "@/api/approvals";
import { fetcher } from "@/api/graphql-client";
import {
  ACTIVE_SESSIONS_QUERY,
  BEGIN_FACTOR_ENROLLMENT_MUTATION,
  CHANGE_PASSWORD_MUTATION,
  CONFIRM_FACTOR_ENROLLMENT_MUTATION,
  DISABLE_TWO_FACTOR_MUTATION,
  MY_MERCHANT_QUERY,
  REVOKE_OTHER_SESSIONS_MUTATION,
  REVOKE_SESSION_MUTATION,
  TWO_FACTOR_STATE_QUERY,
  UPDATE_BRANDING_MUTATION,
  UPDATE_PROFILE_MUTATION,
} from "./document";
import type { APIError } from "@/types/api";

export interface MerchantProfile {
  id: string;
  slug: string;
  name: string;
  legalName: string | null;
  country: string | null;
  status: string;
  primaryColor: string;
  logoUrl: string | null;
  faviconUrl: string | null;
  autoApproveCustomers: boolean;
  pageTitle: string | null;
  tagline: string | null;
  supportEmail: string | null;
  supportReplyTime: string | null;
}

export type BrandingInput = Pick<
  MerchantProfile,
  "name" | "primaryColor" | "logoUrl" | "autoApproveCustomers" | "pageTitle" | "tagline" | "supportEmail" | "supportReplyTime" | "faviconUrl"
>;

export interface TwoFactorState {
  configured: boolean;
  enabled: boolean;
  method: "TOTP" | "SMS" | null;
  phoneLast4: string | null;
  smsAvailable: boolean;
  smsSimulated: boolean;
  version: number;
}

export interface FactorEnrollment {
  id: string;
  method: "TOTP" | "SMS";
  secret: string | null;
  otpauthUri: string | null;
  phoneLast4: string | null;
  expiresAt: string;
  simulated: boolean;
}

export interface ActiveSession {
  id: string;
  deviceLabel: string | null;
  ipAddress: string | null;
  current: boolean;
  lastSeenAt: string | null;
}

export const useMyMerchant = () =>
  useQuery<MerchantProfile, APIError>({
    queryKey: ["myMerchant"],
    queryFn: async () => {
      const data = await fetcher<{ myMerchant: MerchantProfile | null }>(MY_MERCHANT_QUERY);
      if (!data.myMerchant) throw new Error("No business on this account.");
      return data.myMerchant;
    },
  });

const brandingOf = (m: MerchantProfile): BrandingInput => ({
  name: m.name,
  primaryColor: m.primaryColor,
  logoUrl: m.logoUrl,
  autoApproveCustomers: m.autoApproveCustomers,
  pageTitle: m.pageTitle,
  tagline: m.tagline,
  supportEmail: m.supportEmail,
  supportReplyTime: m.supportReplyTime,
  faviconUrl: m.faviconUrl,
});

export const useUpdateBranding = () => {
  const queryClient = useQueryClient();
  return useMutation<MerchantProfile, APIError, { current: MerchantProfile; changes: Partial<BrandingInput> }>({
    mutationFn: async ({ current, changes }) =>
      (await fetcher<{ updateBranding: MerchantProfile }>(UPDATE_BRANDING_MUTATION, { input: { ...brandingOf(current), ...changes } }))
        .updateBranding,
    onSuccess: (merchant) => {
      queryClient.setQueryData(["myMerchant"], merchant);
      void queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { firstName: string; lastName: string; phone: string }>({
    mutationFn: async (input) => {
      await fetcher(UPDATE_PROFILE_MUTATION, { input });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
};

export const useTwoFactorState = () =>
  useQuery<TwoFactorState, APIError>({
    queryKey: ["twoFactor"],
    queryFn: async () => (await fetcher<{ twoFactorState: TwoFactorState }>(TWO_FACTOR_STATE_QUERY)).twoFactorState,
  });

export const useBeginFactorEnrollment = () =>
  useMutation<FactorEnrollment, APIError, { method: "TOTP" | "SMS"; password: string; phone?: string; currentCode?: string }>({
    mutationFn: async ({ method, password, phone, currentCode }) => {
      const details = method === "SMS" ? { method, phone } : { method };
      const token = currentCode ? await approvalToken("REPLACE_2FA", JSON.stringify(details), currentCode) : undefined;
      const data = await fetcher<{ beginFactorEnrollment: FactorEnrollment }>(BEGIN_FACTOR_ENROLLMENT_MUTATION, {
        input: { ...details, password, approvalToken: token },
      });
      return data.beginFactorEnrollment;
    },
  });

export const sendDisableTwoFactorCode = () => sendApprovalCode("DISABLE_2FA", JSON.stringify({}));

export const useDisableTwoFactor = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, string>({
    mutationFn: async (code) => {
      const token = await approvalToken("DISABLE_2FA", JSON.stringify({}), code);
      await fetcher(DISABLE_TWO_FACTOR_MUTATION, { approvalToken: token });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["twoFactor"] }),
  });
};

export const useConfirmFactorEnrollment = () => {
  const queryClient = useQueryClient();
  return useMutation<TwoFactorState, APIError, { id: string; code: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ confirmFactorEnrollment: TwoFactorState }>(CONFIRM_FACTOR_ENROLLMENT_MUTATION, { input })).confirmFactorEnrollment,
    onSuccess: (state) => queryClient.setQueryData(["twoFactor"], state),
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

export const useRevokeSessions = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, string | undefined>({
    mutationFn: async (id) => {
      await (id ? fetcher(REVOKE_SESSION_MUTATION, { id }) : fetcher(REVOKE_OTHER_SESSIONS_MUTATION));
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["sessions"] }),
  });
};
