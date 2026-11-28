import type { Tone } from "@/types/dashboard";
import type { FilterOption } from "@/types/filters";
import type { LedgerTransaction, TransactionDetail } from "@/types/transaction";

export const TRANSACTION_TABS = [
  { slug: "", label: "All", type: null, count: 48210 },
  { slug: "sales", label: "Sales", type: "Sale", count: 36904 },
  { slug: "deposits", label: "Deposits", type: "Deposit", count: 9880 },
  { slug: "withdrawals", label: "Withdrawals", type: "Withdrawal", count: 1426 },
  { slug: "swaps", label: "Swaps", type: "Swap", count: 6 },
  { slug: "sells", label: "Sells to Ovashap", type: "Sell", count: 9 },
] as const;

export type TransactionTab = (typeof TRANSACTION_TABS)[number];

export function findTransactionTab(slug: string): TransactionTab | undefined {
  return TRANSACTION_TABS.find((tab) => tab.slug === slug);
}

export function isMerchantTab(tab: TransactionTab) {
  return tab.type === "Swap" || tab.type === "Sell";
}

export const LEDGER_STATUS_TONE: Record<LedgerTransaction["status"], Tone> = {
  Completed: "success",
  Processing: "primary",
  Confirming: "warning",
  Unsupported: "error",
  Failed: "error",
  Disputed: "error",
};

const all = (values: readonly string[]): FilterOption[] => [
  { value: "all", label: "All" },
  ...values.map((value) => ({ value, label: value })),
];

export const TRANSACTION_FILTER_OPTIONS = {
  source: all(["Customer", "Merchant"]),
  status: all(["Completed", "Processing", "Confirming", "Unsupported", "Failed", "Disputed"]),
  network: all(["Tron", "BNB Chain", "Ethereum", "Solana", "Bitcoin"]),
  currency: all(["NGN", "ZAR"]),
  date: [
    { value: "any", label: "Any date" },
    { value: "today", label: "Today" },
    { value: "week", label: "Last 7 days" },
  ],
} as const satisfies Record<string, readonly FilterOption[]>;

const ADMIN_NOTE = "Including internal states the customer and merchant don’t see.";
const OWN_MOVE_NOTE = "Merchant’s own wallet move. The merchant also sees it in their sub-account ledger.";

const DETAILS: Readonly<Record<string, TransactionDetail>> = {
  OS48213: {
    title: "Sold 500 USDT on Tron",
    amount: "₦756,200.00",
    head: [["Internal status", "Completed"], ["Payout currency", "NGN"]],
    sections: [
      { title: "Amounts", rows: [["Crypto amount", "500 USDT"], ["Base rate at the time", "₦1,520.00"], ["Owed at the base rate", "₦760,000.00"], ["Payout amount sent", "₦756,200.00"]] },
      { title: "Payout", rows: [["Provider", "Paystack NG"], ["Provider reference", "NIP-1111-2283415"], ["Payout account", "GTBank 0231884417"], ["Account name", "Chidi Okafor"]] },
    ],
    timelineNote: ADMIN_NOTE,
    timeline: [
      { title: "Completed", body: "The bank confirmed the payout to GTBank ••••4417.", time: "09:33", icon: "ok", tone: "success" },
      { title: "Payout sent", body: "₦756,200.00 sent through Paystack NG. Reference NIP-1111-2283415.", time: "09:31", internal: true, icon: "send", tone: "primary" },
      { title: "Processing", body: "What the customer and merchant see.", time: "09:31", icon: "clock", tone: "primary" },
      { title: "Sale confirmed", body: "500 USDT debited from the customer’s wallet.", time: "09:31", icon: "wallet", tone: "neutral" },
    ],
    actions: [],
  },
  OS48211: {
    title: "Sold 300 USDT on BNB Chain",
    amount: "R5,412.00",
    head: [["Internal status", "Awaiting funding"], ["Payout currency", "ZAR"]],
    callout: {
      tone: "warning",
      title: "Awaiting funding",
      body: "The ZAR provider balance can’t cover this payout yet. It goes out automatically once the balance is topped up. The customer sees Processing.",
    },
    sections: [
      { title: "Amounts", rows: [["Crypto amount", "300 USDT"], ["Base rate at the time", "R18.10"], ["Owed at the base rate", "R5,430.00"], ["Payout amount sent", "R5,412.00"]] },
      { title: "Payout", rows: [["Provider", "Paystack SA"], ["Provider reference", "Not issued yet"], ["Payout account", "FNB 62845519274"], ["Account name", "Thandi Mokoena"]] },
    ],
    timelineNote: ADMIN_NOTE,
    timeline: [
      { title: "Low balance alert sent", body: "ZAR provider balance R1,850.00 can’t cover this payout after the older payouts in the queue.", time: "09:20", internal: true, icon: "bell", tone: "warning" },
      { title: "Awaiting funding", body: "Payout of R5,412.00 queued at Paystack SA.", time: "09:20", internal: true, icon: "clock", tone: "warning" },
      { title: "Processing", body: "What the customer and merchant see.", time: "09:20", icon: "clock", tone: "primary" },
      { title: "Sale confirmed", body: "300 USDT debited from the customer’s wallet.", time: "09:20", icon: "wallet", tone: "neutral" },
    ],
    actions: [],
  },
  OS48207: {
    title: "Deposit sent on Tron",
    amount: "150.00 USDC",
    head: [["Confirmations", "20 of 20"], ["Sweep", "Not swept"]],
    callout: {
      tone: "error",
      title: "USDC isn’t supported on Tron",
      body: "This deposit can’t be credited automatically. If it can be recovered, credit it to the wallet. Otherwise mark it unrecoverable from Exceptions.",
    },
    sections: [
      { title: "On-chain details", rows: [["Network", "Tron (TRC20)"], ["Address", "TQ7x…9fKp"], ["Hash", "a3f9…71c2"], ["Confirmations", "20 of 20"], ["Sweep reference", "—"], ["Fee", "None"]] },
    ],
    timelineNote: ADMIN_NOTE,
    timeline: [
      { title: "Raised in Exceptions", body: "Wrong network for this coin.", time: "09:03", internal: true, icon: "warn", tone: "error" },
      { title: "Unsupported", body: "What the customer and merchant see.", time: "09:03", icon: "block", tone: "error" },
      { title: "Seen on chain", body: "150 USDC arrived at the customer’s USDT Tron address.", time: "09:02", icon: "in", tone: "primary" },
    ],
    actions: ["chat", "credit"],
  },
  OS48210: {
    title: "Deposit on BNB Chain",
    amount: "320.00 USDT",
    head: [["Confirmations", "8 of 15"], ["Sweep", "Not swept"]],
    sections: [
      { title: "On-chain details", rows: [["Network", "BNB Chain (BEP20)"], ["Address", "0x8F3c…a21C"], ["Hash", "0x4b71…09e1"], ["Confirmations", "8 of 15"], ["Sweep reference", "—"], ["Fee", "None"]] },
    ],
    timelineNote: ADMIN_NOTE,
    timeline: [
      { title: "Chat opened", body: "Thabo Nkosi opened a chat. The deposit is now Disputed.", time: "09:30", icon: "chat", tone: "error" },
      { title: "Confirming", body: "8 of 15 network confirmations so far. It’s credited at 15.", time: "09:14", icon: "clock", tone: "warning" },
      { title: "Seen on chain", body: "320 USDT sent to the customer’s deposit address.", time: "09:12", icon: "in", tone: "primary" },
    ],
    actions: ["chat"],
  },
  OS48196: {
    title: "Withdrawal on Bitcoin",
    amount: "0.0050 BTC",
    head: [["Network fee", "0.00002 BTC"], ["Network", "Bitcoin"]],
    sections: [
      { title: "On-chain details", rows: [["Network", "Bitcoin"], ["To address", "bc1q…7m2k"], ["Hash", "9c2e…41fa"], ["Confirmations", "2 of 2"], ["Sent from", "BTC main wallet"], ["Fee", "0.00002 BTC"]] },
    ],
    timelineNote: ADMIN_NOTE,
    timeline: [
      { title: "Completed", body: "What the customer and merchant see.", time: "08:41", icon: "ok", tone: "success" },
      { title: "Broadcast from main wallet", body: "Sent from the BTC main wallet. Withdrawals never wait for admin review.", time: "08:40", internal: true, icon: "send", tone: "primary" },
      { title: "Requested", body: "0.0050 BTC requested to an outside address.", time: "08:40", icon: "out", tone: "neutral" },
    ],
    actions: ["chat"],
  },
  MS48231: {
    title: "Sold 300 USDT on BNB Chain",
    amount: "R5,445.00",
    head: [["Internal status", "Completed"], ["Payout currency", "ZAR"]],
    sections: [
      { title: "Amounts", rows: [["Crypto amount", "300 USDT"], ["Wallet trade rate", "1 USDT = R18.15"], ["Credited to sub-account", "R5,445.00"], ["Margin", "None (own wallet)"]] },
      { title: "Destination", rows: [["Sub-account", "ZAR sub-account"], ["Balance after", "R1,925,785.00"], ["Verified with", "2FA · authenticator app"], ["Reference", "SL-1411-0031"]] },
    ],
    merchantRole: "Merchant · requested by Pieter Botha",
    timelineNote: OWN_MOVE_NOTE,
    timeline: [
      { title: "Completed", body: "R5,445.00 credited to the ZAR sub-account.", time: "09:22", icon: "ok", tone: "success" },
      { title: "Rate locked", body: "Wallet trade rate 1 USDT = R18.15.", time: "09:22", icon: "send", tone: "primary" },
      { title: "2FA verified", body: "Confirmed by Pieter Botha.", time: "09:22", icon: "clock", tone: "primary" },
      { title: "Requested", body: "300 USDT debited from the USDT sub-account.", time: "09:22", icon: "wallet", tone: "neutral" },
    ],
    actions: [],
  },
  MX48228: {
    title: "Swapped 500 USDT on Tron",
    amount: "0.0071 BTC",
    head: [["Internal status", "Completed"], ["Payout currency", "—"]],
    sections: [
      { title: "Amounts", rows: [["Crypto amount", "500 USDT"], ["Wallet trade rate", "1 USDT = 0.00001428 BTC"], ["Received", "0.0071 BTC"], ["Margin", "None (own wallet)"]] },
      { title: "Destination", rows: [["Sub-account", "BTC sub-account"], ["Balance after", "1.2112 BTC"], ["Verified with", "2FA · authenticator app"], ["Reference", "SW-1411-0042"]] },
    ],
    merchantRole: "Merchant · requested by Adebayo Ade",
    timelineNote: OWN_MOVE_NOTE,
    timeline: [
      { title: "Completed", body: "0.0071 BTC credited to the BTC sub-account.", time: "09:15", icon: "ok", tone: "success" },
      { title: "Rate locked", body: "Wallet trade rate 1 USDT = 0.00001428 BTC.", time: "09:15", icon: "send", tone: "primary" },
      { title: "2FA verified", body: "Confirmed by Adebayo Ade.", time: "09:15", icon: "clock", tone: "primary" },
      { title: "Requested", body: "500 USDT debited from the USDT sub-account.", time: "09:15", icon: "wallet", tone: "neutral" },
    ],
    actions: [],
  },
  MW48226: {
    title: "Withdrew 0.0500 BTC on Bitcoin",
    amount: "0.0500 BTC",
    head: [["Internal status", "Completed"], ["Payout currency", "—"]],
    sections: [
      { title: "Amounts", rows: [["Amount", "0.0500 BTC"], ["Network fee", "0.0002 BTC"], ["They receive", "0.0498 BTC"], ["Margin", "None (own wallet)"]] },
      { title: "Destination", rows: [["Address", "bc1q8x…4kfz"], ["Network", "Bitcoin"], ["Verified with", "2FA · SMS"], ["Reference", "WD-BTC-1411-0012"]] },
    ],
    merchantRole: "Merchant · requested by Ngozi Okeke",
    timelineNote: OWN_MOVE_NOTE,
    timeline: [
      { title: "Broadcast", body: "Waiting for network confirmations (1 of 3).", time: "09:06", icon: "ok", tone: "success" },
      { title: "Sent", body: "0.0498 BTC sent from the main wallet.", time: "09:05", icon: "send", tone: "primary" },
      { title: "2FA verified", body: "Confirmed by Ngozi Okeke.", time: "09:05", icon: "clock", tone: "primary" },
      { title: "Requested", body: "0.0500 BTC debited from the BTC sub-account.", time: "09:05", icon: "wallet", tone: "neutral" },
    ],
    actions: [],
  },
};

export function transactionDetail(tx: LedgerTransaction): TransactionDetail {
  return (
    DETAILS[tx.id] ?? {
      title: `${tx.type} · ${tx.crypto} on ${tx.network}`,
      amount: tx.paidTo ?? tx.crypto,
      head: [["Payout currency", tx.currency ?? "—"]],
      sections: [{ title: "Amounts", rows: [["Crypto amount", tx.crypto], ["Paid to", tx.paidTo ?? "—"]] }],
      timeline: [],
      actions: [],
    }
  );
}

export function transactionDate(tx: LedgerTransaction) {
  return tx.today ? `Today, ${tx.time}` : tx.time;
}
