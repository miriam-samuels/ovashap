import type { Tone } from "@/types/dashboard";
import type { TxStatus, TxType } from "@/types/transaction";

export const TX_TYPES: readonly TxType[] = ["Sale", "Deposit", "Withdrawal"];

export const TX_STATUS_TONE: Record<TxStatus, Tone> = {
  Completed: "success",
  Credited: "success",
  Processing: "primary",
  Confirming: "warning",
  Disputed: "error",
  Failed: "error",
};

export const TX_STATUS_SOLID: ReadonlySet<TxStatus> = new Set(["Disputed"]);

