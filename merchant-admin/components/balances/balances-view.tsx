"use client";

import { ArrowsLeftRight, ArrowUpRight, Info, Minus, Plus } from "@phosphor-icons/react";
import { useState } from "react";
import { quoteCoin, useProviderAlerts, useTreasuryBalances } from "@/api/treasury/treasury";
import { PageHeader } from "@/components/layout/page";
import { BalanceCard } from "@/components/balances/balance-card";
import { AdjustProviderDialog, type BalanceDone, SwapDialog, WithdrawDialog } from "@/components/balances/balance-dialogs";
import { Badge } from "@/components/ui/badge";
import { Callout } from "@/components/ui/callout";
import { CoinIcon } from "@/components/ui/coin-icon";
import { Flag } from "@/components/ui/flag";
import { SectionLabel } from "@/components/ui/section-label";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import {
  type AdjustType,
  BALANCE_COPY,
  type CryptoWallet,
  formatProvider,
  PROVIDERS,
  providerSlug,
} from "@/content/balances";
import type { Fiat } from "@/types/dashboard";

const FLAG: Record<Fiat, string> = { NGN: "NG", ZAR: "ZA" };

export function ProviderStatus({ amount, alert }: { amount: number; alert: number | null }) {
  const low = alert !== null && amount < alert;
  return <Badge tone={low ? "warning" : "success"}>{low ? "Low" : "Healthy"}</Badge>;
}

export function ProviderFlag({ currency }: { currency: Fiat }) {
  return (
    <span className="grid size-10 shrink-0 place-items-center">
      <Flag code={FLAG[currency]} shape="rect" />
    </span>
  );
}

function Section({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <SectionLabel>{label}</SectionLabel>
      <div className="grid gap-4 @2xl:grid-cols-2 @5xl:grid-cols-3">{children}</div>
    </section>
  );
}

export function BalancesView() {
  const balances = useTreasuryBalances().data;
  const alerts = useProviderAlerts();
  const providers: Record<Fiat, number> = { NGN: balances?.providers.NGN ?? 0, ZAR: balances?.providers.ZAR ?? 0 };
  const wallets = balances?.wallets ?? [];
  const [adjusting, setAdjusting] = useState<{ currency: Fiat; type: AdjustType } | null>(null);
  const [swapping, setSwapping] = useState<CryptoWallet | null>(null);
  const [withdrawing, setWithdrawing] = useState<CryptoWallet | null>(null);
  const [toast, setToast] = useState<BalanceDone | null>(null);

  return (
    <>
      <PageHeader title="Balances" />
      <Callout tone="primary" size="compact" icon={Info}>
        {BALANCE_COPY.note}
      </Callout>

      <Section label="Provider balances">
        {PROVIDERS.map((currency) => (
          <BalanceCard
            key={currency}
            head={
              <>
                <ProviderFlag currency={currency} />
                <span className="min-w-0 flex-1 truncate text-label-md font-semibold text-text-strong">
                  {currency} provider balance
                </span>
                <ProviderStatus amount={providers[currency]} alert={alerts[currency]} />
              </>
            }
            value={formatProvider(currency, providers[currency])}
            actions={[
              { icon: Plus, label: "Add funds", onClick: () => setAdjusting({ currency, type: "Add funds" }) },
              { icon: Minus, label: "Reduce funds", onClick: () => setAdjusting({ currency, type: "Reduce funds" }) },
            ]}
            pill={alerts[currency] !== null ? `Alert below ${formatProvider(currency, alerts[currency]!)}` : "No alert level set"}
            history={{ href: ROUTES.providerBalance(providerSlug(currency)), label: `${currency} provider balance history` }}
          />
        ))}
      </Section>

      <Section label="Crypto balances">
        {wallets.map((wallet) => (
          <BalanceCard
            key={wallet.id}
            head={
              <>
                <CoinIcon coin={wallet.coin} size="lg" />
                <span className="min-w-0 truncate text-label-md font-semibold text-text-strong">
                  {wallet.coin} · {wallet.network}
                </span>
              </>
            }
            value={quoteCoin(wallet.coin, wallet.units, wallet.decimals)}
            actions={[
              { icon: ArrowsLeftRight, label: "Swap", disabled: wallet.units === "0", onClick: () => setSwapping(wallet) },
              { icon: ArrowUpRight, label: "Withdraw", disabled: wallet.units === "0", onClick: () => setWithdrawing(wallet) },
            ]}
            pill={wallet.activity}
          />
        ))}
      </Section>

      {adjusting ? (
        <AdjustProviderDialog
          currency={adjusting.currency}
          balance={providers[adjusting.currency]}
          initialType={adjusting.type}
          onClose={() => setAdjusting(null)}
          onDone={(_, done) => {
            setAdjusting(null);
            setToast(done);
          }}
        />
      ) : null}
      {swapping ? (
        <SwapDialog
          wallet={swapping}
          wallets={wallets}
          onClose={() => setSwapping(null)}
          onDone={(done) => {
            setSwapping(null);
            setToast(done);
          }}
        />
      ) : null}
      {withdrawing ? (
        <WithdrawDialog
          wallet={withdrawing}
          onClose={() => setWithdrawing(null)}
          onDone={(done) => {
            setWithdrawing(null);
            setToast(done);
          }}
        />
      ) : null}
      <Toast
        open={toast !== null}
        onOpenChange={(open) => !open && setToast(null)}
        title={toast?.title ?? ""}
        description={toast?.description}
      />
    </>
  );
}
