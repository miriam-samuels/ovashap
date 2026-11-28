"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { fetcher } from "@/api/graphql-client";
import { isCoin, isFiat, toApiNetwork, toNetworkId } from "@/lib/networks";
import {
  COMPLETE_DESTINATION_SAVE_MUTATION,
  PREPARE_BANK_DESTINATION_MUTATION,
  PREPARE_CRYPTO_DESTINATION_MUTATION,
  REMOVE_SAVED_DESTINATION_MUTATION,
  RENAME_SAVED_CRYPTO_DESTINATION_MUTATION,
  REQUEST_DESTINATION_SAVE_MUTATION,
  RESEND_ACCOUNT_ACTION_MUTATION,
  SAVED_DESTINATIONS_QUERY,
  VERIFY_ACCOUNT_ACTION_MUTATION,
} from "./document";
import { accountLabel, type NetworkId, type PayoutAccount, type SavedAddress } from "@/content/wallet";
import type { APIError } from "@/types/api";
import type { Coin } from "@/types/dashboard";

type ApiDestination = {
  id: string;
  kind: string;
  currency: string | null;
  asset: string | null;
  network: string | null;
  label: string;
  bankCode: string | null;
  bankName: string | null;
  accountName: string | null;
  accountLastFour: string | null;
  accountType: string | null;
  address: string | null;
  verification: string;
  simulated: boolean;
  active?: boolean;
};

export type DestinationDraft = ApiDestination & { expiresAt: string };

type ActionCode = { id: string; expiresAt: string; resendAt: string };

export const PAYOUT_BANKS = [{ code: "MOCK", name: "Test bank (simulated)" }] as const;

const ACCOUNT_TYPES: Record<string, PayoutAccount["type"]> = { CHEQUE: "Cheque", CURRENT: "Cheque", SAVINGS: "Savings" };

export const useSavedDestinations = () =>
  useQuery<ApiDestination[], APIError, { accounts: PayoutAccount[]; addresses: SavedAddress[] }>({
    queryKey: ["destinations"],
    queryFn: async () => (await fetcher<{ savedDestinations: ApiDestination[] }>(SAVED_DESTINATIONS_QUERY)).savedDestinations,
    select: (rows) => {
      const live = rows.filter((d) => d.active);
      const accounts: PayoutAccount[] = live.flatMap((d) =>
        d.kind === "BANK" && isFiat(d.currency)
          ? [
              {
                id: d.id,
                currency: d.currency,
                bank: d.bankName ?? d.label,
                number: d.accountLastFour ?? "",
                name: d.accountName ?? "",
                type: d.accountType ? ACCOUNT_TYPES[d.accountType] : undefined,
              },
            ]
          : [],
      );
      const addresses: SavedAddress[] = live.flatMap((d) => {
        const network = d.asset && d.network ? toNetworkId(d.asset, d.network) : undefined;
        return d.kind === "CRYPTO" && d.asset && isCoin(d.asset) && network && d.address
          ? [{ id: d.id, label: d.label, coin: d.asset, network, address: d.address }]
          : [];
      });
      return { accounts, addresses };
    },
  });

export const prepareBankDraft = async (account: PayoutAccount) =>
  (
    await fetcher<{ prepareBankDestination: DestinationDraft }>(PREPARE_BANK_DESTINATION_MUTATION, {
      input: {
        idempotencyKey: crypto.randomUUID(),
        label: accountLabel(account),
        currency: account.currency,
        bankCode: PAYOUT_BANKS[0].code,
        accountNumber: account.number,
        ...(account.currency === "ZAR" ? { accountType: account.type === "Savings" ? "SAVINGS" : "CURRENT" } : {}),
      },
    })
  ).prepareBankDestination;

export type NewAddress = { label: string; coin: Coin; network: NetworkId; address: string };

const prepareCryptoDraft = async ({ label, coin, network, address }: NewAddress) =>
  (
    await fetcher<{ prepareCryptoDestination: DestinationDraft }>(PREPARE_CRYPTO_DESTINATION_MUTATION, {
      input: { idempotencyKey: crypto.randomUUID(), label, asset: coin, network: toApiNetwork(network), address },
    })
  ).prepareCryptoDestination;

export const useCheckBankAccount = () => useMutation<DestinationDraft, APIError, PayoutAccount>({ mutationFn: prepareBankDraft });

export type SaveTarget = { bank: PayoutAccount } | { crypto: NewAddress } | { draftId: string };

export type PendingSave = {
  draftId: string;
  actionId: string;
  label: string;
  replaces?: readonly string[];
};

export const useRequestDestinationSave = () =>
  useMutation<PendingSave, APIError, { target: SaveTarget; pin: string }>({
    mutationFn: async ({ target, pin }) => {
      let draftId: string;
      let label = "";
      if ("draftId" in target) draftId = target.draftId;
      else {
        const draft = "bank" in target ? await prepareBankDraft(target.bank) : await prepareCryptoDraft(target.crypto);
        draftId = draft.id;
        label = draft.label;
      }
      const code = await fetcher<{ requestDestinationSave: ActionCode }>(REQUEST_DESTINATION_SAVE_MUTATION, { input: { draftId, pin } });
      return { draftId, actionId: code.requestDestinationSave.id, label };
    },
  });

export const useResendSaveCode = () =>
  useMutation<ActionCode, APIError, string>({
    mutationFn: async (id) => (await fetcher<{ resendAccountAction: ActionCode }>(RESEND_ACCOUNT_ACTION_MUTATION, { id })).resendAccountAction,
  });

export const useCompleteDestinationSave = () => {
  const queryClient = useQueryClient();
  return useMutation<ApiDestination, APIError, { pending: PendingSave; code: string }>({
    mutationFn: async ({ pending, code }) => {
      const grant = await fetcher<{ verifyAccountAction: { token: string } }>(VERIFY_ACCOUNT_ACTION_MUTATION, {
        input: { id: pending.actionId, code },
      });
      const saved = (
        await fetcher<{ completeDestinationSave: ApiDestination }>(COMPLETE_DESTINATION_SAVE_MUTATION, {
          input: { draftId: pending.draftId, approvalToken: grant.verifyAccountAction.token },
        })
      ).completeDestinationSave;
      await Promise.all((pending.replaces ?? []).map((id) => fetcher(REMOVE_SAVED_DESTINATION_MUTATION, { id })));
      return saved;
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["destinations"] }),
  });
};

export const useRenameAddress = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { id: string; expectedLabel: string; label: string }>({
    mutationFn: async (input) => {
      await fetcher(RENAME_SAVED_CRYPTO_DESTINATION_MUTATION, { input });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["destinations"] }),
  });
};

export const useRemoveDestination = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, string>({
    mutationFn: async (id) => {
      await fetcher(REMOVE_SAVED_DESTINATION_MUTATION, { id });
    },
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["destinations"] }),
  });
};
