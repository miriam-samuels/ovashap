"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher, setToken } from "@/api/graphql-client";
import { uploadPrivate } from "@/api/private-files";
import {
  MERCHANT_SETUP_QUERY,
  MERCHANT_SIGNUP_INVITATION_QUERY,
  REGISTER_MERCHANT_MUTATION,
  REQUEST_VERIFICATION_CODE_MUTATION,
  SAVE_MERCHANT_SETUP_STEP_MUTATION,
  SIGNUP_LEGAL_POLICY_QUERY,
  STOREFRONT_SLUG_AVAILABILITY_QUERY,
  VERIFY_EMAIL_CODE_MUTATION,
} from "./document";
import type { AuthChallenge } from "@/types/auth";
import { APIError } from "@/types/api";
import type { MerchantRegistration, MerchantSetup, MerchantSetupInput, SignupLegalPolicy, UploadedBranding } from "@/types/onboarding";

const CHALLENGE_KEY = "ovashap-verify";

const requestCode = async () => {
  const data = await fetcher<{ requestVerificationCode: AuthChallenge }>(REQUEST_VERIFICATION_CODE_MUTATION);
  sessionStorage.setItem(CHALLENGE_KEY, data.requestVerificationCode.id);
  return data.requestVerificationCode;
};

export const hasVerificationChallenge = () => Boolean(sessionStorage.getItem(CHALLENGE_KEY));

export const useSignupInvitation = (token: string) => {
  return useQuery<boolean, APIError>({
    queryKey: ["signupInvitation", token],
    queryFn: async () => {
      const data = await fetcher<{ merchantSignupInvitation: { valid: boolean } }>(MERCHANT_SIGNUP_INVITATION_QUERY, { token });
      return data.merchantSignupInvitation.valid;
    },
    enabled: Boolean(token),
  });
};

export const useSignupLegalPolicy = () => {
  return useQuery<SignupLegalPolicy, APIError>({
    queryKey: ["signupLegalPolicy"],
    queryFn: async () => {
      const data = await fetcher<{ signupLegalPolicy: SignupLegalPolicy }>(SIGNUP_LEGAL_POLICY_QUERY, { audience: "MERCHANT" });
      return data.signupLegalPolicy;
    },
  });
};

export const useRegisterMerchant = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, MerchantRegistration>({
    mutationFn: async (input) => {
      const data = await fetcher<{ registerMerchant: { token: string } }>(REGISTER_MERCHANT_MUTATION, { input });
      setToken(data.registerMerchant.token);
      queryClient.removeQueries({ queryKey: ["me"] });
      await requestCode().catch(() => undefined);
    },
  });
};

export const useResendVerificationCode = () => {
  return useMutation<AuthChallenge, APIError, void>({ mutationFn: requestCode });
};

export const useVerifyEmailCode = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, string>({
    mutationFn: async (code) => {
      const challengeId = sessionStorage.getItem(CHALLENGE_KEY);
      if (!challengeId) throw new APIError("Send a new code and try again.");
      await fetcher(VERIFY_EMAIL_CODE_MUTATION, { input: { challengeId, code } });
      sessionStorage.removeItem(CHALLENGE_KEY);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["me"] }),
  });
};

export const useMerchantSetup = () => {
  return useQuery<MerchantSetup, APIError>({
    queryKey: ["merchantSetup"],
    queryFn: async () => {
      const data = await fetcher<{ merchantSetup: MerchantSetup }>(MERCHANT_SETUP_QUERY);
      return data.merchantSetup;
    },
  });
};

export const useSaveMerchantSetupStep = () => {
  const queryClient = useQueryClient();
  return useMutation<MerchantSetup, APIError, MerchantSetupInput>({
    mutationFn: async (input) => {
      const data = await fetcher<{ saveMerchantSetupStep: MerchantSetup }>(SAVE_MERCHANT_SETUP_STEP_MUTATION, { input });
      return data.saveMerchantSetupStep;
    },
    onSuccess: (setup) => {
      queryClient.setQueryData(["merchantSetup"], setup);
      void queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
};

export const useSlugAvailability = (slug: string, enabled: boolean) => {
  return useQuery<boolean, APIError>({
    queryKey: ["slugAvailability", slug],
    queryFn: async () => {
      const data = await fetcher<{ storefrontSlugAvailability: { available: boolean } }>(STOREFRONT_SLUG_AVAILABILITY_QUERY, { slug });
      return data.storefrontSlugAvailability.available;
    },
    enabled,
  });
};

export const useUploadLogo = () => {
  return useMutation<UploadedBranding, APIError, File>({
    mutationFn: async (file) => {
      if (!["image/png", "image/svg+xml"].includes(file.type) || file.size > 2 * 1024 * 1024) {
        throw new APIError("Choose a PNG or SVG up to 2 MB.");
      }
      const result = await uploadPrivate<Partial<UploadedBranding>>("/private/branding-assets", file, file.type);
      if (!result.logoUrl || !result.faviconUrl) throw new APIError("Upload failed. Try again.");
      return { logoUrl: result.logoUrl, faviconUrl: result.faviconUrl };
    },
  });
};
