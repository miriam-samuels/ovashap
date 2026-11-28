"use client";

import { X } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { ConsoleButton, type ConsoleButtonHierarchy } from "@/components/ui/console-button";
import { Form } from "@/components/ui/form";
import { cn } from "@/lib/cn";

const widths = {
  sm: "max-w-110",
  md: "max-w-143",
  lg: "max-w-160",
  xl: "max-w-200",
} as const;

export function ConsoleModal({
  open,
  onOpenChange,
  title,
  badge,
  description,
  children,
  confirm,
  cancelLabel = "Cancel",
  onConfirm,
  busy = false,
  disabled = false,
  tone = "primary",
  size = "md",
  footer,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  badge?: React.ReactNode;
  description?: React.ReactNode;
  children?: React.ReactNode;
  confirm?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  busy?: boolean;
  disabled?: boolean;
  tone?: ConsoleButtonHierarchy;
  size?: keyof typeof widths;
  footer?: React.ReactNode;
}) {
  return (
    <Dialog.Root open={open} onOpenChange={(next) => (busy && !next ? undefined : onOpenChange(next))}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-scrim" />
        <Dialog.Content
          className={cn(
            "fixed top-1/2 left-1/2 z-60 flex max-h-[calc(100dvh_-_--spacing(8))] w-[calc(100vw_-_--spacing(8))] -translate-x-1/2 -translate-y-1/2 flex-col",
            "overflow-y-auto rounded-modal bg-bg-default p-6 outline-none",
            widths[size],
          )}
        >
          <Form
            onSubmit={() => {
              if (!disabled && onConfirm) onConfirm();
            }}
            busy={busy}
            className="flex flex-col gap-4"
          >
            <div className="flex items-center gap-4">
              <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
                <Dialog.Title className="min-w-0 truncate text-page-title font-bold text-text-strong">{title}</Dialog.Title>
                {badge}
              </div>
              <Dialog.Close
                aria-label="Close"
                disabled={busy}
                className="grid size-8 shrink-0 place-items-center rounded-full bg-primary-mute text-text-strong outline-none transition-colors hover:bg-primary-faint/50 focus-visible:ring-2 focus-visible:ring-secondary-base"
              >
                <X aria-hidden className="size-4.5" />
              </Dialog.Close>
            </div>
            {description ? (
              <Dialog.Description className="text-caption-xs text-text-sub">{description}</Dialog.Description>
            ) : (
              <Dialog.Description className="sr-only">{title}</Dialog.Description>
            )}
            {children}
            {footer ??
              (confirm ? (
                <div className="flex items-center justify-end gap-6 pt-0">
                  <Dialog.Close
                    disabled={busy}
                    className="rounded-xs text-paragraph-sm text-text-sub outline-none hover:text-text-strong focus-visible:ring-2 focus-visible:ring-secondary-base disabled:opacity-50"
                  >
                    {cancelLabel}
                  </Dialog.Close>
                  <ConsoleButton type="submit" hierarchy={tone} size="lg" loading={busy} disabled={disabled}>
                    {confirm}
                  </ConsoleButton>
                </div>
              ) : null)}
          </Form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function FieldPair({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <span className="text-caption-xs text-text-sub">{label}</span>
      <span className="text-paragraph-sm break-words text-text-strong">{value}</span>
    </div>
  );
}

export function ModalActions({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-wrap items-center justify-end gap-3 border-t border-stroke-row pt-5">{children}</div>;
}
