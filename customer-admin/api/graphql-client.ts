"use client";

import { ClientError, GraphQLClient, type Variables } from "graphql-request";
import { getToken } from "@/api/session-token";
import { APIError } from "@/types/api";

export const ENDPOINT = process.env.NEXT_PUBLIC_GRAPHQL_ENDPOINT ?? "";

const LABEL_REQUESTS = process.env.NODE_ENV === "development";

const client = new GraphQLClient(ENDPOINT || "http://localhost/graphql", {
  headers: (): Record<string, string> => {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  },

  requestMiddleware: (request) =>
    LABEL_REQUESTS && request.operationName
      ? { ...request, url: `${request.url}?op=${request.operationName}` }
      : request,
});

export async function request<TData>(
  document: string,
  variables?: Variables,
  signal?: AbortSignal,
): Promise<TData> {
  if (!ENDPOINT) {
    throw new APIError(
      "NEXT_PUBLIC_GRAPHQL_ENDPOINT is not set. Copy .env.example to .env.local and fill it in.",
    );
  }

  try {
    const response = await client.rawRequest<TData>({
      query: document,
      variables,
      signal,
    });
    return response.data;
  } catch (caught) {
    if (signal?.aborted) throw caught;

    if (caught instanceof ClientError) {
      const first = caught.response.errors?.[0];
      const code = first?.extensions?.code;
      throw new APIError(
        first?.message || "The server rejected the request.",
        typeof code === "string" ? code : undefined,
        caught.response.status,
      );
    }

    throw new APIError(
      "We couldn't reach the server. Check your connection and try again.",
    );
  }
}
