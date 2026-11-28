"use client";

import { Copy, Info, Warning } from "@phosphor-icons/react";
import QRCode from "qrcode";
import { useMemo, useState } from "react";
import { apiNetwork, useCryptoAddresses, useFundingAccounts, useRequestDepositAddress, useRequestFundingAccount } from "@/api/wallets/wallets";
import { type Detail, DetailsPanel, useCopy } from "@/components/sub-accounts/flow-parts";
import type { FlowProps } from "@/components/sub-accounts/wallet-action-flow";
import { Button } from "@/components/ui/button";
import { Callout } from "@/components/ui/callout";
import { SelectField } from "@/components/ui/form-controls";
import { Modal } from "@/components/ui/modal";
import { useWalletStore } from "@/components/sub-accounts/wallets-store";
import { DEPOSIT_ACCOUNTS, isFiat, NETWORKS } from "@/content/wallet-actions";
import { formatCrypto } from "@/lib/money";
import type { Coin } from "@/types/dashboard";

function SimulatedNote() {
  return (
    <Callout tone="warning" size="note" icon={Warning}>
      Simulated for testing. Never send real money to these details.
    </Callout>
  );
}

function useShare() {
  const { copy, toast } = useCopy();
  const share = (title: string, text: string, copied: string) => {
    if (typeof navigator.share === "function") {
      navigator.share({ title, text }).catch(() => {});
    } else {
      copy(text, copied, "Paste them wherever you need to share them.");
    }
  };
  return { share, copy, toast };
}

export function DepositFlow({ id, onClose }: FlowProps) {
  return isFiat(id) ? <FiatDeposit id={id} onClose={onClose} /> : <CryptoDeposit coin={id} onClose={onClose} />;
}

function FiatDeposit({ id, onClose }: { id: "NGN" | "ZAR"; onClose: () => void }) {
  const copyText = DEPOSIT_ACCOUNTS[id];
  const accounts = useFundingAccounts();
  const request = useRequestFundingAccount();
  const account = accounts.data?.find((a) => a.currency === id);
  const { share, copy, toast } = useShare();
  const details: Detail[] = account
    ? [
        { label: "Bank", value: account.bankName ?? "—" },
        { label: "Account number", value: account.accountNumber ?? "—", copy: true },
        ...(account.branchCode ? [{ label: "Branch code", value: account.branchCode, copy: true }] : []),
        { label: "Account name", value: account.accountName ?? "—" },
      ]
    : [];
  const text = details.map((d) => `${d.label}: ${d.value}`).join("\n");

  return (
    <>
      <Modal
        open
        onOpenChange={(open) => (open ? null : onClose())}
        phone="page"
        size="xs"
        title={`Deposit ${id}`}
        description={copyText.body}
        footer={
          <>
            {account ? (
              <Button hierarchy="muted" size="lg" onClick={() => share(`${id} deposit details`, text, "Account details copied")}>
                Share details
              </Button>
            ) : null}
            <Button size="lg" onClick={onClose}>
              Done
            </Button>
          </>
        }
      >
        {account ? (
          <DetailsPanel details={details} onCopy={(d) => copy(d.value.replace(/\s/g, ""), `${d.label} copied`, d.value)} />
        ) : accounts.isPending ? null : (
          <Button block disabled={request.isPending} loading={request.isPending} onClick={() => request.mutate(id)}>
            Get my {id} account details
          </Button>
        )}
        {request.error ?? accounts.error ? (
          <Callout tone="error" size="note" icon={Warning}>
            {(request.error ?? accounts.error)?.message}
          </Callout>
        ) : null}
        {account?.simulated ? <SimulatedNote /> : null}
        <Callout tone="primary" size="note" icon={Info}>
          {copyText.note.replace(/ This account is only for .*$/, "")}
        </Callout>
      </Modal>
      {toast}
    </>
  );
}

function QrCode({ text, label }: { text: string; label: string }) {
  const { path, size } = useMemo(() => {
    const { modules } = QRCode.create(text, { errorCorrectionLevel: "M" });
    let d = "";
    for (let row = 0; row < modules.size; row++) {
      for (let col = 0; col < modules.size; col++) if (modules.get(row, col)) d += `M${col} ${row}h1v1h-1z`;
    }
    return { path: d, size: modules.size };
  }, [text]);
  return (
    <span className="rounded-xl border border-stroke-soft bg-white p-3">
      <svg role="img" aria-label={label} viewBox={`0 0 ${size} ${size}`} shapeRendering="crispEdges" className="size-40 text-black">
        <path d={path} fill="currentColor" />
      </svg>
    </span>
  );
}

function CryptoDeposit({ coin, onClose }: { coin: Coin; onClose: () => void }) {
  const { routes } = useWalletStore();
  const networks = NETWORKS[coin].filter((n) => routes.some((r) => r.asset === coin && r.network === apiNetwork(n.id) && r.depositsEnabled));
  const [networkId, setNetworkId] = useState(networks[0]?.id ?? "");
  const network = networks.find((n) => n.id === networkId) ?? networks[0];
  const addresses = useCryptoAddresses();
  const request = useRequestDepositAddress();
  const { share, copy, toast } = useShare();

  if (!network) {
    return (
      <Modal open onOpenChange={(open) => (open ? null : onClose())} phone="page" size="xs" title={`Deposit ${coin}`}>
        <Callout tone="warning" size="note" icon={Warning}>
          Deposits of {coin} aren’t open right now.
        </Callout>
      </Modal>
    );
  }

  const route = routes.find((r) => r.asset === coin && r.network === apiNetwork(network.id));
  const wallet = addresses.data?.find((a) => a.asset === coin && a.network === apiNetwork(network.id));
  const address = wallet?.address ?? "";
  const minimum = route ? formatCrypto(route.minimumDepositUnits, route.decimals, coin) : null;

  return (
    <>
      <Modal
        open
        onOpenChange={(open) => (open ? null : onClose())}
        phone="page"
        size="xs"
        title={`Deposit ${coin}`}
        description={`Send ${coin} from any wallet or exchange.`}
        footer={
          <>
            {address ? (
              <Button hierarchy="muted" size="lg" onClick={() => share(`${coin} address · ${network.name}`, address, "Address copied")}>
                Share address
              </Button>
            ) : null}
            <Button size="lg" onClick={onClose}>
              Done
            </Button>
          </>
        }
      >
        {networks.length > 1 ? (
          <SelectField
            label="Network"
            value={network.id}
            onChange={(event) => setNetworkId(event.target.value)}
            options={networks.map((n) => ({ value: n.id, label: n.label }))}
          />
        ) : null}
        {!address ? (
          addresses.isPending ? null : (
            <Button block disabled={request.isPending} loading={request.isPending} onClick={() => request.mutate({ asset: coin, network: apiNetwork(network.id) })}>
              Get my {coin} address on {network.name}
            </Button>
          )
        ) : (
        <div className="flex flex-col items-center gap-4 rounded-xl bg-bg-surface p-5 text-center">
          <QrCode text={address} label={`QR code for your ${coin} address on ${network.name}`} />
          <div className="flex w-full flex-col gap-1">
            <p className="text-caption-md text-text-soft">
              Your {coin} address · {network.name}
            </p>
            <p className="text-label-md font-semibold break-all text-text-strong">{address}</p>
          </div>
          <Button hierarchy="muted" size="sm" leadingIcon={Copy} onClick={() => copy(address, "Address copied")}>
            Copy address
          </Button>
        </div>
        )}
        {request.error ?? addresses.error ? (
          <Callout tone="error" size="note" icon={Warning}>
            {(request.error ?? addresses.error)?.message}
          </Callout>
        ) : null}
        {wallet?.simulated ? <SimulatedNote /> : null}
        <Callout tone="warning" size="note" icon={Warning}>
          Send only {coin} on {network.name} to this address. Other coins or networks can’t be recovered.
          {minimum ? ` Minimum deposit: ${minimum}.` : ""}
        </Callout>
      </Modal>
      {toast}
    </>
  );
}
