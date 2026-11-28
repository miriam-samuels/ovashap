import { ArrowSquareOut } from "@phosphor-icons/react/ssr";
import { NETWORKS, type NetworkId } from "@/content/wallet";
import { shortHash } from "@/lib/dates-display";

export function HashLink({ network, hash }: { network: NetworkId; hash: string }) {
  return (
    <a
      href={NETWORKS[network].explorer(hash)}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-1.5 text-primary-base outline-none hover:text-primary-dark focus-visible:underline"
    >
      {shortHash(hash)}
      <ArrowSquareOut aria-hidden className="size-4" />
      <span className="sr-only">(opens the block explorer)</span>
    </a>
  );
}
