import { FIATS, isCoin, type NetworkId } from "@/content/wallet";
import type { Fiat } from "@/types/dashboard";

export { isCoin };

const NETWORK_IDS: Record<string, NetworkId> = { tron: "tron", solana: "solana", "bnb-chain": "bsc", bitcoin: "bitcoin" };

export const toNetworkId = (asset: string, network: string): NetworkId | undefined =>
  network === "ethereum" ? (asset === "ETH" ? "eth" : "ethereum") : NETWORK_IDS[network];

const API_NETWORKS: Partial<Record<NetworkId, string>> = { bsc: "bnb-chain", eth: "ethereum" };
export const toApiNetwork = (id: NetworkId) => API_NETWORKS[id] ?? id;

export const isFiat = (asset: string | null): asset is Fiat => (FIATS as readonly string[]).includes(asset ?? "");
