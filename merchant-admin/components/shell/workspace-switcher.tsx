"use client";

import { Check, ShieldCheck, UsersThree, X } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import { Dialog, DropdownMenu } from "radix-ui";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { WORKSPACE_URLS } from "@/constants/routes";
import { cn } from "@/lib/cn";

type Workspace = { title: string; description: string; icon: Icon; current: boolean; href?: string };

const WORKSPACES: readonly Workspace[] = [
  { title: "Ovashap Admin", description: "Merchants, money and settings", icon: ShieldCheck, current: true },
  { title: "Ovashap (Customers)", description: "Your own customers and sales", icon: UsersThree, current: false, href: WORKSPACE_URLS.customers },
];

function OptionBody({ workspace }: { workspace: Workspace }) {
  return (
    <>
      <IconTile icon={workspace.icon} tone={workspace.current ? "primary" : "neutral"} size="md" />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-label-md font-semibold text-text-strong">{workspace.title}</span>
        <span className="truncate text-paragraph-xs text-text-sub">{workspace.description}</span>
      </span>
      {workspace.current ? <Check aria-hidden className="size-5 shrink-0 text-primary-base" /> : null}
    </>
  );
}

const option = (current: boolean) =>
  cn(
    "flex w-full items-center gap-3 rounded-2xl p-3 text-left outline-none transition-colors",
    current ? "bg-primary-mute" : "hover:bg-bg-layer data-[highlighted]:bg-bg-layer focus-visible:bg-bg-layer",
  );

export function WorkspaceMenu({ children }: { children: React.ReactNode }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>{children}</DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="z-50 flex w-75 flex-col gap-1 rounded-2xl border border-stroke-soft bg-bg-default p-2 shadow-menu outline-none"
        >
          <DropdownMenu.Label className="px-3 pt-2 pb-1 text-overline-sm font-semibold text-text-soft uppercase">Switch to</DropdownMenu.Label>
          {WORKSPACES.map((workspace) =>
            workspace.current ? (
              <DropdownMenu.Item key={workspace.title} className={option(true)} aria-current="true">
                <OptionBody workspace={workspace} />
              </DropdownMenu.Item>
            ) : (
              <DropdownMenu.Item key={workspace.title} asChild className={option(false)}>
                <a href={workspace.href}>
                  <OptionBody workspace={workspace} />
                </a>
              </DropdownMenu.Item>
            ),
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

export function WorkspaceSheet({ children }: { children: React.ReactNode }) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>{children}</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-60 bg-overlay" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-4 bottom-[max(--spacing(4),env(safe-area-inset-bottom))] z-60 mx-auto flex max-w-120 flex-col gap-4 rounded-3xl bg-bg-default px-5 pt-6 pb-5 shadow-xxl outline-none"
        >
          <div className="flex items-center gap-3">
            <Dialog.Title className="min-w-0 flex-1 text-heading-xs font-semibold text-text-strong">Switch to</Dialog.Title>
            <Dialog.Close asChild>
              <IconButton icon={X} label="Close" size="sm" />
            </Dialog.Close>
          </div>
          <div className="flex flex-col gap-2">
            {WORKSPACES.map((workspace) =>
              workspace.current ? (
                <Dialog.Close key={workspace.title} className={option(true)} aria-current="true">
                  <OptionBody workspace={workspace} />
                </Dialog.Close>
              ) : (
                <a key={workspace.title} href={workspace.href} className={option(false)}>
                  <OptionBody workspace={workspace} />
                </a>
              ),
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
