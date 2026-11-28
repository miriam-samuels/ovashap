"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import type { APIError } from "@/types/api";

const ADDRESS_FIELDS = `
  slug
  version
  storefrontPath
  shareUrl
`;

const STOREFRONT_ADDRESS_QUERY = `
query StorefrontAddress {
  storefrontAddress {${ADDRESS_FIELDS}}
}
`;

const CHANGE_STOREFRONT_SLUG_MUTATION = `
mutation ChangeStorefrontSlug($input: ChangeStorefrontSlug!) {
  changeStorefrontSlug(input: $input) {
    current {${ADDRESS_FIELDS}}
  }
}
`;

const DOMAIN_FIELDS = `
  id
  hostname
  simulated
  status
  dnsStatus
  tlsStatus
  failureCode
  version
  record {
    type
    name
    value
  }
  customUrl
`;

const CUSTOM_DOMAIN_QUERY = `
query CustomDomain {
  customDomain {${DOMAIN_FIELDS}}
}
`;

const ADD_CUSTOM_DOMAIN_MUTATION = `
mutation AddCustomDomain($input: AddCustomDomain!) {
  addCustomDomain(input: $input) {${DOMAIN_FIELDS}}
}
`;

const VERIFY_CUSTOM_DOMAIN_MUTATION = `
mutation VerifyCustomDomain($input: ChangeCustomDomain!) {
  verifyCustomDomain(input: $input) {${DOMAIN_FIELDS}}
}
`;

const REMOVE_CUSTOM_DOMAIN_MUTATION = `
mutation RemoveCustomDomain($input: ChangeCustomDomain!) {
  removeCustomDomain(input: $input) {${DOMAIN_FIELDS}}
}
`;

export interface StorefrontAddress {
  slug: string;
  version: number;
  storefrontPath: string;
  shareUrl: string | null;
}

export interface ApiCustomDomain {
  id: string;
  hostname: string;
  simulated: boolean;
  status: string;
  dnsStatus: string;
  tlsStatus: string;
  failureCode: string | null;
  version: number;
  record: { type: string; name: string; value: string } | null;
  customUrl: string | null;
}

export const useStorefrontAddress = () =>
  useQuery<StorefrontAddress, APIError>({
    queryKey: ["storefrontAddress"],
    queryFn: async () => (await fetcher<{ storefrontAddress: StorefrontAddress }>(STOREFRONT_ADDRESS_QUERY)).storefrontAddress,
  });

export const useChangeSlug = () => {
  const queryClient = useQueryClient();
  return useMutation<StorefrontAddress, APIError, { slug: string; expectedVersion: number }>({
    mutationFn: async ({ slug, expectedVersion }) =>
      (
        await fetcher<{ changeStorefrontSlug: { current: StorefrontAddress } }>(CHANGE_STOREFRONT_SLUG_MUTATION, {
          input: { slug, expectedVersion, idempotencyKey: crypto.randomUUID(), acknowledgeBrokenLinks: true },
        })
      ).changeStorefrontSlug.current,
    onSuccess: (address) => {
      queryClient.setQueryData(["storefrontAddress"], address);
      void queryClient.invalidateQueries({ queryKey: ["me"] });
      void queryClient.invalidateQueries({ queryKey: ["myMerchant"] });
    },
  });
};

export const useCustomDomain = () =>
  useQuery<ApiCustomDomain | null, APIError>({
    queryKey: ["customDomain"],
    queryFn: async () => (await fetcher<{ customDomain: ApiCustomDomain | null }>(CUSTOM_DOMAIN_QUERY)).customDomain,
    refetchInterval: (query) => (query.state.data?.status === "VERIFYING" ? 5_000 : false),
  });

export const useCustomDomainAction = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiCustomDomain, APIError, { action: "add"; hostname: string } | { action: "verify" | "remove"; domain: ApiCustomDomain }>({
    mutationFn: async (input) => {
      const idempotencyKey = crypto.randomUUID();
      if (input.action === "add") {
        return (await fetcher<{ addCustomDomain: ApiCustomDomain }>(ADD_CUSTOM_DOMAIN_MUTATION, { input: { hostname: input.hostname, idempotencyKey } }))
          .addCustomDomain;
      }
      const change = { id: input.domain.id, expectedVersion: input.domain.version, idempotencyKey };
      if (input.action === "verify") {
        return (await fetcher<{ verifyCustomDomain: ApiCustomDomain }>(VERIFY_CUSTOM_DOMAIN_MUTATION, { input: change })).verifyCustomDomain;
      }
      return (await fetcher<{ removeCustomDomain: ApiCustomDomain }>(REMOVE_CUSTOM_DOMAIN_MUTATION, { input: change })).removeCustomDomain;
    },
    onSuccess: (domain) => queryClient.setQueryData(["customDomain"], domain),
  });
};
