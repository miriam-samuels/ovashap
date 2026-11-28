"use client";

import { useState } from "react";
import { useWalletTradeRates } from "@/api/rates/rates";
import { quoteAmount, sendMoneyApprovalCode, useApproveAndConfirm, usePrepareWalletTrade } from "@/api/wallets/wallets";
import { isFiat, rateText } from "@/content/wallet-actions";
import type { WalletId } from "@/content/wallets";
import { decimalText } from "@/lib/money";
import type { MoneySource, TradeQuote } from "@/types/wallet-api";

export function useQuotedTrade(source: MoneySource) {
  const rates = useWalletTradeRates().data ?? [];
  const prepare = usePrepareWalletTrade();
  const approve = useApproveAndConfirm();
  const [quote, setQuote] = useState<TradeQuote | null>(null);

  const rate = (from: WalletId, to: WalletId) => {
    const direct = rates.find((r) => r.from === from && r.to === to)?.rate;
    if (direct) return direct;
    const inverse = rates.find((r) => r.from === to && r.to === from)?.rate;
    return inverse ? 1 / inverse : undefined;
  };

  const line = (from: WalletId, to: WalletId) => {
    const r = rate(from, to);
    if (!r) return "Shown before you confirm";
    const perUnitOfTo = isFiat(from) && (!isFiat(to) || r < 1);
    return perUnitOfTo ? `1 ${to} = ${rateText(1 / r, from)}` : `1 ${from} = ${rateText(r, to)}`;
  };

  const start = async (from: WalletId, to: WalletId, typed: string) => {
    const next = await prepare.mutateAsync({ source, fromAsset: from, toAsset: to, amount: decimalText(typed) });
    setQuote(next);
    return next;
  };

  const confirm = async (code: string) => {
    if (!quote) return;
    await approve.mutateAsync({ action: "WALLET_TRADE", quoteId: quote.id, code });
  };

  const sendCode = async () => {
    if (quote) await sendMoneyApprovalCode("WALLET_TRADE", quote.id);
  };

  const terms = quote
    ? {
        from: quoteAmount(quote.fromAsset, quote.fromUnits, quote.fromDecimals),
        to: quoteAmount(quote.toAsset, quote.toUnits, quote.toDecimals),
        simulated: quote.simulated,
      }
    : null;

  return { rate, line, start, confirm, sendCode, terms, preparing: prepare.isPending, error: prepare.error };
}
