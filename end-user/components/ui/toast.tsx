"use client";

import { CheckCircle, X } from "@phosphor-icons/react";
import { Toast as ToastPrimitive } from "radix-ui";
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

const subscribe = () => () => {};

const placements = {
  header: "inset-x-4 top-19 lg:top-24 lg:right-6 lg:left-auto lg:w-90",
  screen: "inset-x-4 top-3 mx-auto max-w-102",
} as const;

export function Toast({
  open,
  onOpenChange,
  title,
  description,
  placement = "header",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  placement?: keyof typeof placements;
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return null;
  return createPortal(
    <ToastPrimitive.Provider duration={5000} swipeDirection="right">
      <ToastPrimitive.Root
        open={open}
        onOpenChange={onOpenChange}
        className="flex items-center gap-3 rounded-xl bg-bg-weak py-3 pr-3 pl-4 text-text-inverse shadow-lg"
      >
        <CheckCircle aria-hidden weight="fill" className="size-6 shrink-0 text-success-base" />
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <ToastPrimitive.Title className="text-label-md font-semibold">{title}</ToastPrimitive.Title>
          {description ? (
            <ToastPrimitive.Description className="text-caption-md opacity-72">{description}</ToastPrimitive.Description>
          ) : null}
        </div>
        <ToastPrimitive.Close
          aria-label="Dismiss"
          className="grid shrink-0 place-items-center rounded-full opacity-72 outline-none hover:opacity-100 focus-visible:ring-2 focus-visible:ring-primary-base"
        >
          <X aria-hidden className="size-5" />
        </ToastPrimitive.Close>
      </ToastPrimitive.Root>
      <ToastPrimitive.Viewport className={cn("fixed z-70 flex flex-col gap-2 outline-none", placements[placement])} />
    </ToastPrimitive.Provider>,
    document.body,
  );
}
