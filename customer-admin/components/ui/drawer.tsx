"use client";

import { X } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { Form } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { cn } from "@/lib/cn";

const widths = { md: "sm:w-140", sm: "sm:w-120" } as const;

export function Drawer({
  open,
  onOpenChange,
  title,
  titleActions,
  lead,
  description,
  size = "md",
  footer,
  onSubmit,
  busy = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  titleActions?: React.ReactNode;
  lead?: React.ReactNode;
  description?: string;
  size?: keyof typeof widths;
  footer?: React.ReactNode;
  onSubmit?: () => void;
  busy?: boolean;
  children: React.ReactNode;
}) {
  const body = (
    <>
      <div className="@container flex-1 overflow-y-auto overscroll-contain px-4 pt-2 pb-6 sm:px-6">{children}</div>
      {footer ? (
        <div className="flex gap-3 bg-bg-surface px-4 pt-5 pb-[max(--spacing(5),env(safe-area-inset-bottom))] sm:px-6 [&>*]:flex-1">
          {footer}
        </div>
      ) : null}
    </>
  );
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-overlay" />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed inset-x-0 top-12 bottom-0 z-60 flex flex-col overflow-hidden rounded-t-3xl bg-bg-default shadow-xxl outline-none",
            "sm:inset-x-auto sm:top-0 sm:right-0 sm:rounded-tr-none sm:rounded-l-3xl",
            widths[size],
          )}
        >
          <div className="flex items-center gap-3 px-4 py-5 sm:px-6">
            {lead}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex min-w-0 items-center gap-2">
                <Dialog.Title className="truncate text-heading-xs font-semibold text-text-strong">{title}</Dialog.Title>
                {titleActions}
              </div>
              {description ? <Dialog.Description className="truncate text-caption-md text-text-soft">{description}</Dialog.Description> : null}
            </div>
            <Dialog.Close asChild>
              <IconButton icon={X} label="Close" size="sm" />
            </Dialog.Close>
          </div>
          {onSubmit ? (
            <Form onSubmit={onSubmit} busy={busy} className="contents">
              {body}
            </Form>
          ) : (
            body
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
