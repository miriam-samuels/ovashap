"use client";

import { List, X } from "@phosphor-icons/react";
import { Dialog } from "radix-ui";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { ROUTES } from "@/constants/routes";
import { nav } from "@/content/landing";
import { Logo } from "@/components/ui/logo";
import { ButtonLink, buttonClass } from "@/components/ui/button";
import { SmartLink } from "@/components/ui/smart-link";

const navLink =
  "rounded-md text-label-md font-medium text-text-muted outline-none transition-colors hover:text-text-strong focus-visible:ring-2 focus-visible:ring-primary-base";

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  return (
    <header className="pointer-events-none sticky top-0 z-40 px-5 pt-4 md:px-8 md:pt-6">
      <div className="pointer-events-auto mx-auto flex h-15.5 max-w-300 items-center justify-between gap-4 rounded-full border border-stroke-soft bg-bg-nav py-3 pr-3 pl-5 shadow-nav backdrop-blur-md md:h-17.5 md:pl-6">
        <SmartLink href={ROUTES.home} aria-label={nav.home} className="rounded-md text-primary-base outline-none focus-visible:ring-2 focus-visible:ring-primary-base">
          <Logo className="h-5.5 md:h-6" />
        </SmartLink>

        <nav aria-label="Main" className="hidden items-center gap-9 xl:flex">
          {nav.links.map((link) => (
            <SmartLink key={link.href} href={link.href} className={navLink}>
              {link.label}
            </SmartLink>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <ButtonLink href={nav.forMerchants.href} hierarchy="outline" size="sm" className="hidden md:inline-flex">
            {nav.forMerchants.label}
          </ButtonLink>
          <ButtonLink href={nav.getTheApp.href} size="sm" className="h-10 px-4 md:h-11 md:px-5">
            {nav.getTheApp.label}
          </ButtonLink>
          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              aria-label={nav.openMenu}
              className="grid size-10 place-items-center rounded-full bg-bg-subtle text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-primary-base xl:hidden"
            >
              <List aria-hidden className="size-5" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm" />
              <Dialog.Content
                aria-describedby={undefined}
                className="fixed inset-x-5 top-4 z-50 flex flex-col gap-2 rounded-4xl border border-stroke-soft bg-bg-default p-5 shadow-panel outline-none md:inset-x-auto md:right-8 md:top-6 md:w-90"
              >
                <div className="flex items-center justify-between pb-2">
                  <Dialog.Title className="text-primary-base">
                    <Logo className="h-5.5" label={nav.menuTitle} />
                  </Dialog.Title>
                  <Dialog.Close
                    aria-label={nav.closeMenu}
                    className="grid size-10 place-items-center rounded-full bg-bg-subtle text-text-strong outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
                  >
                    <X aria-hidden className="size-5" />
                  </Dialog.Close>
                </div>
                <nav aria-label="Main" className="flex flex-col">
                  {nav.links.map((link) => (
                    <SmartLink
                      key={link.href}
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className={cn(navLink, "rounded-xl px-3 py-3 text-label-lg hover:bg-bg-layer")}
                    >
                      {link.label}
                    </SmartLink>
                  ))}
                </nav>
                <div className="grid gap-2.5 pt-2">
                  <SmartLink href={nav.forMerchants.href} onClick={() => setOpen(false)} className={buttonClass("outline", "md")}>
                    {nav.forMerchants.label}
                  </SmartLink>
                  <SmartLink href={nav.getTheApp.href} onClick={() => setOpen(false)} className={buttonClass("primary", "md")}>
                    {nav.getTheApp.label}
                  </SmartLink>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>
    </header>
  );
}
