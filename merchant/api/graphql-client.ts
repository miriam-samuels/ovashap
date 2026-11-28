"use client";

import { ClientError, GraphQLClient, type Variables } from "graphql-request";
import { ROUTES } from "@/constants/routes";
import { APIError } from "@/types/api";

const ENDPOINT_PATH = "/api/graphql";

const TOKEN_KEY = "x-tk";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token: string) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

export const fetcher = async <T>(query: string, variables?: Variables): Promise<T> => {
  const token = getToken();
  const client = new GraphQLClient(`${window.location.origin}${ENDPOINT_PATH}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  try {
    return await client.request<T>(query, variables);
  } catch (error) {
    if (error instanceof ClientError) {
      const status = error.response.status;
      const first = error.response.errors?.[0];
      const code = first?.extensions?.code;
      if (status === 401 || (token && code === "UNAUTHENTICATED")) {
        clearToken();
        if (window.location.pathname !== ROUTES.auth.signIn) window.location.href = ROUTES.auth.signIn;
      }

      throw new APIError(
        first?.message || "The server rejected the request.",
        typeof code === "string" ? code : undefined,
        status,
      );
    }

    throw new APIError("We couldn't reach the server. Check your connection and try again.");
  }
};
