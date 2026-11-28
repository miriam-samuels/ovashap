"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { NetworkList } from "@/components/deposit/network-list";
import { FlowScreen } from "@/components/layout/flow-screen";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { COINS, type NetworkId } from "@/content/wallet";
import type { Coin } from "@/types/dashboard";

export function ChooseNetwork({ coin }: { coin: Coin }) {
  const router = useRouter();
  const [navigating, startNavigation] = useTransition();
  const [network, setNetwork] = useState<NetworkId>(COINS[coin].networks[0]);
  return (
    <FlowScreen
      back={ROUTES.deposit}
      gap={4}
      title="Choose a network"
      description="Pick the network your sending wallet or exchange uses. Each network has its own address."
      pinFooter
      footer={
        <Button size="xl" block loading={navigating} onClick={() => startNavigation(() => router.push(ROUTES.depositAddress(coin, network)))}>
          Show my address
        </Button>
      }
    >
      <p className="text-overline-sm font-semibold text-text-soft uppercase">{coin} networks</p>
      <NetworkList coin={coin} value={network} onValueChange={setNetwork} />
      <Alert tone="warning" title={`Send only ${coin} on the network you pick`}>
        Other coins or networks may be lost.
      </Alert>
    </FlowScreen>
  );
}
