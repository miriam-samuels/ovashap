"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { toApiNetwork } from "@/lib/networks";
import { CONFIRM_CRYPTO_WITHDRAWAL_MUTATION, PREPARE_CRYPTO_WITHDRAWAL_MUTATION } from "./document";
import type { NetworkId } from "@/content/wallet";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";

export type WithdrawalQuote = {
  id: string;
  asset: string;
  network: string;
  destination: string;
  grossUnits: string;
  feeUnits: string;
  netUnits: string;
  simulated: boolean;
  expiresAt: string;
};

export type ConfirmedWithdrawal = { id: string; status: string; transactionHash: string | null; createdAt: string; quote: WithdrawalQuote };

export type WithdrawalRequest = {
  coin: Coin;
  network: NetworkId;
  grossUnits: string;
  to: { destinationId: string } | { destination: string };
};

export const usePrepareWithdrawal = () =>
  useMutation<WithdrawalQuote, APIError, WithdrawalRequest>({
    mutationFn: async ({ coin, network, grossUnits, to }) =>
      (
        await fetcher<{ prepareCryptoWithdrawal: WithdrawalQuote }>(PREPARE_CRYPTO_WITHDRAWAL_MUTATION, {
          input: { idempotencyKey: crypto.randomUUID(), asset: coin, network: toApiNetwork(network), grossUnits, ...to },
        })
      ).prepareCryptoWithdrawal,
  });

export const useConfirmWithdrawal = () => {
  const queryClient = useQueryClient();
  return useMutation<ConfirmedWithdrawal, APIError, { quoteId: string; pin: string }>({
    mutationFn: async (input) =>
      (await fetcher<{ confirmCryptoWithdrawal: ConfirmedWithdrawal }>(CONFIRM_CRYPTO_WITHDRAWAL_MUTATION, { input })).confirmCryptoWithdrawal,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["wallet"] });
      void queryClient.invalidateQueries({ queryKey: ["activity"] });
    },
  });
};
