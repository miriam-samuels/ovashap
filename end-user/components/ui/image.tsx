"use client";

import NextImage, { type ImageProps } from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

type LoadState = "loading" | "loaded" | "failed";

const placeholders: Record<LoadState, string> = {
  loading: "animate-pulse bg-bg-layer",
  loaded: "",
  failed: "bg-bg-layer",
};

export function Image({ className, onLoad, onError, alt, ...props }: ImageProps) {
  const [state, setState] = useState<LoadState>("loading");
  return (
    <NextImage
      {...props}
      alt={alt}
      aria-busy={state === "loading" || undefined}
      className={cn(placeholders[state], className)}
      onLoad={(event) => {
        setState("loaded");
        onLoad?.(event);
      }}
      onError={(event) => {
        setState("failed");
        onError?.(event);
      }}
    />
  );
}

export function Img({ className, onLoad, onError, alt, ...props }: React.ComponentProps<"img">) {
  const [state, setState] = useState<LoadState>("loading");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      alt={alt}
      aria-busy={state === "loading" || undefined}
      className={cn(placeholders[state], className)}
      ref={(node) => {
        if (node?.complete && node.naturalWidth > 0 && state === "loading") setState("loaded");
      }}
      onLoad={(event) => {
        setState("loaded");
        onLoad?.(event);
      }}
      onError={(event) => {
        setState("failed");
        onError?.(event);
      }}
    />
  );
}
