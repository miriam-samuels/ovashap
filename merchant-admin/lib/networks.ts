const NETWORKS: Record<string, string> = {
  ethereum: "Ethereum",
  tron: "Tron",
  solana: "Solana",
  bsc: "BNB Chain",
  bnb: "BNB Chain",
  "bnb-chain": "BNB Chain",
  bitcoin: "Bitcoin",
};

export const networkName = (network: string) => NETWORKS[network.toLowerCase()] ?? network;
