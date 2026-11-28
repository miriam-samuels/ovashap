"use client";

import { X } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/cn";

const titleSizes = { md: "text-title-lg", lg: "text-heading-sm" } as const;

export function BottomSheet({
  open,
  onOpenChange,
  title,
  description,
  footer,
  titleSize = "md",
  className,
  onSubmit,
  busy = false,
  children,
}: {
  titleSize?: keyof typeof titleSizes;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  className?: string;
  onSubmit?: () => void;
  busy?: boolean;
  children: React.ReactNode;
}) {
  const footerRow = footer ? <div className="flex flex-col gap-4">{footer}</div> : null;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 mx-auto max-w-110 bg-opacity-black-5" />
        <Dialog.Content
          className={cn(
            "fixed inset-x-0 bottom-0 z-50 mx-auto flex max-h-[88dvh] max-w-110 flex-col gap-4 overflow-y-auto overscroll-contain",
            "rounded-t-3xl bg-bg-default px-5 pt-3 pb-[max(--spacing(7),env(safe-area-inset-bottom))] outline-none",
            className,
          )}
        >
          <span aria-hidden className="mx-auto h-1 w-10 shrink-0 rounded-full bg-bg-muted" />
          <div className="flex items-start gap-3">
            <Dialog.Title className={cn("min-w-0 flex-1 font-semibold text-text-strong", titleSizes[titleSize])}>{title}</Dialog.Title>
            <Dialog.Close
              aria-label="Close"
              className="mt-0.5 grid size-6 place-items-center rounded-full text-text-sub outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base"
            >
              <X aria-hidden className="size-5" />
            </Dialog.Close>
          </div>
          {description ? (
            <Dialog.Description className="text-paragraph-sm text-text-sub">{description}</Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          {onSubmit ? (
            <Form onSubmit={onSubmit} busy={busy} className="contents">
              {children}
              {footerRow}
            </Form>
          ) : (
            <>
              {children}
              {footerRow}
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
