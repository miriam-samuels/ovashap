"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import type { Variables } from "graphql-request";
import { request } from "@/api/graphql-client";
import type { Scope } from "@/api/query-keys";
import type { APIError } from "@/types/api";

const DEFAULT_STALE_MS = 30_000;

async function resolve<TData>(
  document: string,
  resolver: string,
  variables: unknown,
  signal?: AbortSignal,
): Promise<TData> {
  const data = await request<Record<string, TData>>(
    document,
    variables as Variables | undefined,
    signal,
  );
  return data[resolver];
}

export type QueryHookOptions = {
  enabled?: boolean;
  refetchInterval?: number | false;
  staleTime?: number;
};

export function createQuery<TData, TVariables = void>(config: {
  resolver: string;
  document: string;
  scope: Scope;

  key?: (variables: TVariables) => readonly unknown[];
  enabled?: (variables: TVariables) => boolean;
  staleTime?: number;
  paginated?: boolean;
}) {
  return (variables?: TVariables, options?: QueryHookOptions) =>
    useQuery<TData, APIError>({
      queryKey: [
        config.scope,
        config.resolver,
        ...(config.key?.(variables as TVariables) ??
          (variables === undefined ? [] : [variables])),
      ],
      queryFn: ({ signal }) =>
        resolve<TData>(config.document, config.resolver, variables, signal),
      enabled:
        (options?.enabled ?? true) &&
        (config.enabled?.(variables as TVariables) ?? true),
      staleTime: options?.staleTime ?? config.staleTime ?? DEFAULT_STALE_MS,
      refetchInterval: options?.refetchInterval,
      placeholderData: config.paginated ? keepPreviousData : undefined,
    });
}

export type MutationOptions<TData, TVariables> = {
  onSuccess?: (data: TData, variables: TVariables) => void;
  onError?: (error: APIError, variables: TVariables) => void;
};

export function createMutation<TData, TVariables = void>(config: {
  resolver: string;
  document: string;
  invalidates?: readonly Scope[];
}) {
  return (options?: MutationOptions<TData, TVariables>) => {
    const queryClient = useQueryClient();

    return useMutation<TData, APIError, TVariables>({
      mutationFn: (variables) =>
        resolve<TData>(config.document, config.resolver, variables),

      retry: false,

      onSuccess: (data, variables) => {
        for (const scope of config.invalidates ?? []) {
          void queryClient.invalidateQueries({ queryKey: [scope] });
        }
        options?.onSuccess?.(data, variables);
      },

      onError: (error, variables) => options?.onError?.(error, variables),
    });
  };
}
