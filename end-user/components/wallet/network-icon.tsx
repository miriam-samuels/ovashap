import { Image } from "@/components/ui/image";
import { NETWORKS, type NetworkId } from "@/content/wallet";
import { cn } from "@/lib/cn";

const sizes = { md: "size-8", sm: "size-6" } as const;

export function NetworkIcon({ network, size = "md", muted = false }: { network: NetworkId; size?: keyof typeof sizes; muted?: boolean }) {
  return (
    <Image
      src={NETWORKS[network].icon}
      alt=""
      width={32}
      height={32}
      unoptimized
      className={cn("shrink-0 rounded-full", sizes[size], muted && "opacity-50 grayscale")}
    />
  );
}
