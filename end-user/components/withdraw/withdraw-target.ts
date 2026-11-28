import type { WithdrawDraft } from "@/components/withdraw/withdraw-store";
import type { SavedAddress } from "@/content/wallet";

export function withdrawTarget(draft: WithdrawDraft, addresses: readonly SavedAddress[]) {
  const typed = draft.address.trim();
  if (typed) return { address: typed, label: draft.save && draft.label.trim() ? draft.label.trim() : undefined, isNew: true };
  const saved = addresses.find((address) => address.id === draft.addressId);
  return saved ? { address: saved.address, label: saved.label, isNew: false } : null;
}
