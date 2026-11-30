"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { approvalToken } from "@/api/approvals";
import { fetcher } from "@/api/graphql-client";
import {
  CONFIRM_PLATFORM_CRYPTO_MUTATION,
  PLATFORM_CRYPTO_APPROVAL_PAYLOAD_QUERY,
  PREPARE_PLATFORM_CRYPTO_MUTATION,
  RECORD_TREASURY_ADJUSTMENT_MUTATION,
  SET_TREASURY_ALERT_SETTINGS_MUTATION,
  TREASURY_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY,
  TREASURY_ALERT_SETTINGS_QUERY,
  TREASURY_BALANCES_QUERY,
  TREASURY_STATEMENT_QUERY,
} from "./document";
import type { AdjustType, CryptoWallet, ProviderMovement, ProviderMovementType } from "@/content/balances";
import { clockTime, daysAgo, relativeDay } from "@/lib/dates";
import { decimalToUnits, unitsToDecimal, unitsToNumber } from "@/lib/money";
import { networkName } from "@/lib/networks";
import type { APIError } from "@/types/api";
import type { Coin, Fiat } from "@/types/dashboard";

type ApiBalance = { asset: string; network: string; decimals: number; spendableUnits: string; inventoryUnits: string; reservedUnits: string; observedAt: string | null; simulated: boolean };

export type AlertSettings = {
  version: number;
  recipients: string[];
  lowFiat: { NGN: string | null; ZAR: string | null };
  largeWithdrawals: { NGN: string | null; ZAR: string | null };
  lowCrypto: { asset: string; network: string; thresholdUnits: string }[];
  updatedAt: string;
};

type ApiStatementRow = {
  id: string;
  createdAt: string;
  type: string;
  source: string;
  reference: string;
  reason: string;
  actorName: string | null;
  merchantName: string | null;
  spendableDeltaUnits: string;
  spendableAfterUnits: string;
};

const COINS: readonly string[] = ["USDT", "USDC", "BTC", "ETH"];

export const useTreasuryBalances = () =>
  useQuery<ApiBalance[], APIError, { providers: Partial<Record<Fiat, number>>; wallets: CryptoWallet[]; simulated: boolean }>({
    queryKey: ["treasuryBalances"],
    queryFn: async () => (await fetcher<{ treasuryBalances: ApiBalance[] }>(TREASURY_BALANCES_QUERY)).treasuryBalances,
    select: (rows) => ({
      providers: Object.fromEntries(rows.filter((r) => r.asset === "NGN" || r.asset === "ZAR").map((r) => [r.asset, unitsToNumber(r.spendableUnits, r.decimals)])),
      wallets: rows
        .filter((r) => COINS.includes(r.asset))
        .map((r) => ({
          id: `${r.asset}-${r.network}`.toLowerCase(),
          coin: r.asset as Coin,
          network: networkName(r.network),
          apiNetwork: r.network,
          decimals: r.decimals,
          units: r.inventoryUnits,
          amount: unitsToNumber(r.inventoryUnits, r.decimals),
          activity: r.observedAt ? `Checked · ${relativeDay(r.observedAt)}, ${clockTime(r.observedAt)}` : "Not checked yet",
        })),
      simulated: rows.some((r) => r.simulated),
    }),
  });

export const useAlertSettings = () =>
  useQuery<AlertSettings | null, APIError>({
    queryKey: ["alertSettings"],
    queryFn: async () => (await fetcher<{ treasuryAlertSettings: AlertSettings | null }>(TREASURY_ALERT_SETTINGS_QUERY)).treasuryAlertSettings,
  });

export function useProviderAlerts(): Record<Fiat, number | null> {
  const low = useAlertSettings().data?.lowFiat;
  const level = (units: string | null | undefined) => (units ? unitsToNumber(units, 2) : null);
  return { NGN: level(low?.NGN), ZAR: level(low?.ZAR) };
}

export const useSetAlertSettings = () => {
  const queryClient = useQueryClient();
  return useMutation<AlertSettings, APIError, Omit<AlertSettings, "version" | "updatedAt"> & { version?: number; reason: string }>({
    mutationFn: async ({ version, ...settings }) =>
      (await fetcher<{ setTreasuryAlertSettings: AlertSettings }>(SET_TREASURY_ALERT_SETTINGS_MUTATION, { input: { expectedVersion: version ?? 0, ...settings } }))
        .setTreasuryAlertSettings,
    onSuccess: (settings) => queryClient.setQueryData(["alertSettings"], settings),
  });
};

export const useAdjustProvider = () => {
  const queryClient = useQueryClient();
  return useMutation<void, APIError, { currency: Fiat; type: AdjustType; amount: string; reason: string; reference?: string; code: string }>({
    mutationFn: async ({ currency, type, amount, reason, reference, code }) => {
      const amountMinorUnits = decimalToUnits(amount, 2);
      if (!amountMinorUnits) throw new Error("Enter an amount with at most 2 decimal places.");
      const details = {
        idempotencyKey: crypto.randomUUID(),
        currency,
        type: type === "Add funds" ? "ADD" : "REDUCE",
        amountMinorUnits,
        reason,
        bankReference: reference || null,
      };
      const payload = (await fetcher<{ treasuryAdjustmentApprovalPayload: string }>(TREASURY_ADJUSTMENT_APPROVAL_PAYLOAD_QUERY, { input: details }))
        .treasuryAdjustmentApprovalPayload;
      const token = await approvalToken("TREASURY_ADJUSTMENT", payload, code);
      await fetcher(RECORD_TREASURY_ADJUSTMENT_MUTATION, { input: { ...details, approvalToken: token } });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["treasuryBalances"] });
      void queryClient.invalidateQueries({ queryKey: ["treasury"] });
      void queryClient.invalidateQueries({ queryKey: ["treasuryStatement"] });
    },
  });
};

const TYPE: Record<string, ProviderMovementType> = {
  CUSTOMER_PAYOUT: "Customer payout",
  MERCHANT_WITHDRAWAL: "Merchant withdrawal",
  PAYOUT_RELEASED: "Payout returned",
};

export const useProviderStatement = (currency: Fiat) =>
  useQuery<ApiStatementRow[], APIError, ProviderMovement[]>({
    queryKey: ["treasuryStatement", currency],
    queryFn: async () =>
      (await fetcher<{ treasuryStatement: { nodes: ApiStatementRow[] } }>(TREASURY_STATEMENT_QUERY, { filter: { currency }, first: 100 })).treasuryStatement.nodes,
    select: (rows) =>
      rows.map((r) => {
        const credit = !r.spendableDeltaUnits.startsWith("-");
        const adjustment = r.type.startsWith("ADJUSTMENT") || r.type === "TREASURY_ADJUSTMENT";
        return {
          id: r.id,
          date: `${relativeDay(r.createdAt)}, ${clockTime(r.createdAt)}`,
          type: adjustment ? (credit ? "Adjustment +" : "Adjustment −") : (TYPE[r.type] ?? (credit ? "Payout returned" : "Customer payout")),
          amount: `${credit ? "+" : "−"}${unitsToDecimal(r.spendableDeltaUnits.replace("-", ""), 2)}`,
          credit,
          balanceAfter: unitsToDecimal(r.spendableAfterUnits, 2),
          details: [r.reason, r.merchantName, r.actorName].filter(Boolean).join(" · "),
          reference: r.reference,
          source: r.actorName ? "Admin" : "System",
          inRange: daysAgo(r.createdAt) <= 30,
        };
      }),
  });

export type PlatformCryptoQuote = {
  id: string;
  kind: "SWAP" | "WITHDRAW";
  asset: string;
  network: string;
  decimals: number;
  grossUnits: string;
  feeUnits: string;
  netUnits: string;
  destination: string | null;
  toAsset: string | null;
  toNetwork: string | null;
  toDecimals: number | null;
  toUnits: string | null;
  rate: string | null;
  simulated: boolean;
  expiresAt: string | null;
};

type PlatformCryptoInput = { wallet: CryptoWallet; amount: string } & (
  | { kind: "SWAP"; toAsset: string; toNetwork: string }
  | { kind: "WITHDRAW"; destination: string }
);

export const usePreparePlatformCrypto = () =>
  useMutation<PlatformCryptoQuote, APIError, PlatformCryptoInput>({
    mutationFn: async ({ wallet, amount, ...move }) => {
      const grossUnits = decimalToUnits(amount, wallet.decimals);
      if (!grossUnits || grossUnits === "0") throw new Error(`Enter an amount with at most ${wallet.decimals} decimal places.`);
      const input = {
        idempotencyKey: crypto.randomUUID(),
        kind: move.kind,
        asset: wallet.coin,
        network: wallet.apiNetwork,
        grossUnits,
        ...(move.kind === "SWAP" ? { toAsset: move.toAsset, toNetwork: move.toNetwork } : { destination: move.destination }),
      };
      return (await fetcher<{ preparePlatformCrypto: PlatformCryptoQuote }>(PREPARE_PLATFORM_CRYPTO_MUTATION, { input })).preparePlatformCrypto;
    },
  });

export const useConfirmPlatformCrypto = () => {
  const queryClient = useQueryClient();
  return useMutation<{ id: string; status: string; lastError: string | null }, APIError, { quoteId: string; code: string }>({
    mutationFn: async ({ quoteId, code }) => {
      const payload = (await fetcher<{ platformCryptoApprovalPayload: string }>(PLATFORM_CRYPTO_APPROVAL_PAYLOAD_QUERY, { quoteId }))
        .platformCryptoApprovalPayload;
      const token = await approvalToken("PLATFORM_CRYPTO", payload, code);
      return (
        await fetcher<{ confirmPlatformCrypto: { id: string; status: string; lastError: string | null } }>(CONFIRM_PLATFORM_CRYPTO_MUTATION, {
          input: { quoteId, approvalToken: token },
        })
      ).confirmPlatformCrypto;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["treasuryBalances"] });
      void queryClient.invalidateQueries({ queryKey: ["ledger"] });
    },
  });
};

export function quoteRateText(quote: PlatformCryptoQuote) {
  if (!quote.rate || !quote.toAsset) return "—";
  try {
    const { rateNumerator, rateDenominator } = JSON.parse(quote.rate) as { rateNumerator: string; rateDenominator: string };
    const perFrom = Number(rateNumerator) / Number(rateDenominator);
    if (!perFrom) return "—";
    const fmt = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: n < 1 ? 8 : 2 });
    return perFrom >= 1 ? `1 ${quote.asset} = ${fmt(perFrom)} ${quote.toAsset}` : `1 ${quote.toAsset} = ${fmt(1 / perFrom)} ${quote.asset}`;
  } catch {
    return "—";
  }
}

export const quoteCoin = (asset: string, units: string, decimals: number) => `${unitsToDecimal(units, decimals)} ${asset}`;
