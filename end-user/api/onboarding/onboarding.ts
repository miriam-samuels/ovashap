"use client";

import { useMerchant } from "@/components/providers/merchant-provider";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher, getToken, setToken } from "@/api/graphql-client";
import type { AuthChallenge } from "@/types/auth";
import { APIError } from "@/types/api";

const SIGNUP_LEGAL_POLICY_QUERY = `
query SignupLegalPolicy($audience: SignupAudience!) {
  signupLegalPolicy(audience: $audience) {
    mode
    canRegister
    fingerprint
  }
}
`;

const REGISTER_CUSTOMER_MUTATION = `
mutation RegisterCustomer($input: CustomerRegistration!) {
  registerCustomer(input: $input) {
    token
  }
}
`;

const REQUEST_VERIFICATION_CODE_MUTATION = `
mutation RequestVerificationCode {
  requestVerificationCode {
    id
    expiresAt
    resendAt
  }
}
`;

const VERIFY_EMAIL_CODE_MUTATION = `
mutation VerifyEmailCode($input: CodeProof!) {
  verifyEmailCode(input: $input)
}
`;

const HAS_TRANSACTION_PIN_QUERY = `
query HasTransactionPin {
  hasTransactionPin
}
`;

const SET_TRANSACTION_PIN_MUTATION = `
mutation SetTransactionPin($input: SetTransactionPin!) {
  setTransactionPin(input: $input)
}
`;

type LegalPolicy = { mode: "REQUIRED" | "UNCONFIGURED_TEST" | "UNAVAILABLE"; canRegister: boolean; fingerprint: string | null };

export type CustomerRegistration = { firstName: string; lastName: string; email: string; phone: string; password: string };

const CHALLENGE_KEY = "ovashap-verify";

const requestCode = async () => {
  const data = await fetcher<{ requestVerificationCode: AuthChallenge }>(REQUEST_VERIFICATION_CODE_MUTATION);
  sessionStorage.setItem(CHALLENGE_KEY, data.requestVerificationCode.id);
  return data.requestVerificationCode;
};

export const hasVerificationChallenge = () => Boolean(sessionStorage.getItem(CHALLENGE_KEY));

export const useSignupLegalPolicy = () =>
  useQuery<LegalPolicy, APIError>({
    queryKey: ["signupLegalPolicy"],
    queryFn: async () =>
      (await fetcher<{ signupLegalPolicy: LegalPolicy }>(SIGNUP_LEGAL_POLICY_QUERY, { audience: "CUSTOMER" })).signupLegalPolicy,
  });

export const useRegisterCustomer = () => {
  const queryClient = useQueryClient();
  const { slug } = useMerchant();
  return useMutation<void, APIError, { details: CustomerRegistration; policy?: LegalPolicy }>({
    mutationFn: async ({ details, policy }) => {
      const data = await fetcher<{ registerCustomer: { token: string } }>(REGISTER_CUSTOMER_MUTATION, {
        input: {
          ...details,
          merchantSlug: slug,
          ...(policy?.mode === "REQUIRED" && policy.fingerprint ? { consent: { accepted: true, fingerprint: policy.fingerprint } } : {}),
        },
      });
      setToken(data.registerCustomer.token);
      queryClient.removeQueries({ queryKey: ["me"] });
      await requestCode().catch(() => undefined);
    },
  });
};

export const useResendVerificationCode = () => useMutation<AuthChallenge, APIError, void>({ mutationFn: requestCode });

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

export const useHasTransactionPin = () =>
  useQuery<boolean, APIError>({
    queryKey: ["hasPin"],
    queryFn: async () => (getToken() ? (await fetcher<{ hasTransactionPin: boolean }>(HAS_TRANSACTION_PIN_QUERY)).hasTransactionPin : false),
  });

export const useSetTransactionPin = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { pin: string; password: string }>({
    mutationFn: async (input) => {
      await fetcher(SET_TRANSACTION_PIN_MUTATION, { input });
    },
    onSuccess: () => queryClient.setQueryData(["hasPin"], true),
  });
};
