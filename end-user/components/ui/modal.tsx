"use client";

import { ArrowLeft, X } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { Form } from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { cn } from "@/lib/cn";
import type { Tone } from "@/types/dashboard";

const widths = {
  "2xs": "sm:max-w-105",
  xs: "sm:max-w-120",
  sm: "sm:max-w-130",
  md: "sm:max-w-140",
} as const;

const gaps = { lg: "gap-6", md: "gap-5", sm: "gap-4" } as const;

const phoneLayouts = {
  sheet: {
    content:
      "inset-x-4 bottom-[max(--spacing(4),env(safe-area-inset-bottom))] max-h-[calc(100dvh_-_--spacing(8))] rounded-3xl p-7",
    header: "items-start gap-4",
    icon: "",
    text: "",
    title: "",
    description: "",
    footer: "",
  },
  page: {
    content: cn(
      "inset-0 rounded-none px-4 pt-[max(--spacing(4),env(safe-area-inset-top))] pb-[max(--spacing(4),env(safe-area-inset-bottom))]",
      "sm:max-h-[calc(100dvh_-_--spacing(8))] sm:rounded-3xl sm:p-7",
    ),
    header: "flex-wrap items-center gap-x-3 gap-y-5 sm:flex-nowrap sm:items-start sm:gap-4",
    icon: "max-sm:hidden",
    text: "max-sm:contents",
    title: "max-sm:flex-1",
    description: "max-sm:basis-full",
    footer: "mt-auto sm:mt-0",
  },
} as const;

const aligns = {
  start: { header: "", text: "gap-1" },
  center: { header: "flex-col items-center text-center", text: "items-center gap-4" },
} as const;

export function Modal({
  open,
  onOpenChange,
  icon,
  lead,
  tone,
  title,
  description,
  footer,
  size = "md",
  gap = "md",
  phone = "sheet",
  align = "start",
  showClose = true,
  onBack,
  behind = false,
  onSubmit,
  busy = false,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  icon?: Icon;
  lead?: React.ReactNode;
  tone?: Tone;
  title: string;
  description?: React.ReactNode;
  footer?: React.ReactNode;
  size?: keyof typeof widths;
  gap?: keyof typeof gaps;
  phone?: keyof typeof phoneLayouts;
  align?: keyof typeof aligns;
  showClose?: boolean;
  onBack?: () => void;
  behind?: boolean;
  onSubmit?: () => void;
  busy?: boolean;
  children?: React.ReactNode;
}) {
  const layout = phoneLayouts[phone];
  const alignment = aligns[align];
  const page = phone === "page";
  const footerRow = footer ? <div className={cn("flex flex-col-reverse gap-3 sm:flex-row sm:[&>*]:flex-1", layout.footer)}>{footer}</div> : null;
  const back = <IconButton icon={ArrowLeft} label="Back" size="sm" onClick={onBack} className="sm:hidden" />;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className={cn("fixed inset-0 z-60 bg-overlay", behind && "sm:hidden")} />
        <Dialog.Content
          {...(description ? {} : { "aria-describedby": undefined })}
          className={cn(
            "fixed z-60 mx-auto flex flex-col overflow-y-auto overscroll-contain bg-bg-default shadow-xxl outline-none",
            "sm:inset-x-0 sm:top-1/2 sm:bottom-auto sm:w-full sm:-translate-y-1/2",
            layout.content,
            widths[size],
            gaps[gap],
            behind && "sm:invisible",
          )}
        >
          <div className={cn("flex", layout.header, alignment.header)}>
            {page ? onBack ? back : <Dialog.Close asChild>{back}</Dialog.Close> : null}
            {lead ?? (icon ? <IconTile icon={icon} tone={tone} size="lg" className={layout.icon} /> : null)}
            <div className={cn("flex min-w-0 flex-1 flex-col", alignment.text, layout.text)}>
              <Dialog.Title className={cn("min-w-0 text-heading-xs font-semibold text-text-strong", layout.title)}>{title}</Dialog.Title>
              {description ? (
                <Dialog.Description className={cn("text-paragraph-sm text-text-sub", layout.description)}>
                  {description}
                </Dialog.Description>
              ) : null}
            </div>
            {showClose && align === "start" ? (
              <Dialog.Close asChild>
                <IconButton icon={X} label="Close" size="sm" className={cn(page && "max-sm:hidden")} />
              </Dialog.Close>
            ) : null}
          </div>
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
