import type { StaticImageData } from "next/image";
import { Image } from "@/components/ui/image";
import { cn } from "@/lib/cn";

type FrameProps = {
  src: StaticImageData;
  alt: string;
  sizes: string;
  preload?: boolean;
  className?: string;
};

export function PhoneFrame({ src, alt, sizes, preload, cropped = false, className }: FrameProps & { cropped?: boolean }) {
  return (
    <div className={cn("@container", className)}>
      <div
        className={cn(
          "bg-device p-[2.6cqw] shadow-device",
          cropped ? "rounded-t-[16cqw] pb-0" : "rounded-[16cqw]",
        )}
      >
        <Image
          src={src}
          alt={alt}
          sizes={sizes}
          preload={preload}
          className={cn("h-auto w-full", cropped ? "rounded-t-[13.5cqw]" : "rounded-[13.5cqw]")}
        />
      </div>
    </div>
  );
}

export function BrowserFrame({ src, alt, sizes, preload, url, className }: FrameProps & { url: string }) {
  return (
    <div className={cn("overflow-hidden rounded-xl border border-stroke-soft bg-bg-default shadow-device md:rounded-2xl", className)}>
      <div className="relative flex h-7 items-center gap-1.5 bg-device-chrome px-3 md:h-8.5 md:gap-2 md:px-3.5">
        <span aria-hidden className="size-1.5 rounded-full bg-traffic-red md:size-2" />
        <span aria-hidden className="size-1.5 rounded-full bg-traffic-amber md:size-2" />
        <span aria-hidden className="size-1.5 rounded-full bg-traffic-green md:size-2" />
        <span className="absolute inset-x-0 mx-auto w-2/5 truncate rounded-sm bg-bg-default px-3 py-0.5 text-center text-caption-xs text-text-sub md:py-1">
          {url}
        </span>
      </div>
      <Image src={src} alt={alt} sizes={sizes} preload={preload} className="h-auto w-full" />
    </div>
  );
}
