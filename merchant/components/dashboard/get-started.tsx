"use client";

import type { Icon } from "@phosphor-icons/react";
import { CaretRight, ChartLineUp, CopySimple, Link as LinkIcon, Palette, X } from "@phosphor-icons/react";
import { Image } from "@/components/ui/image";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CopyStoreLink } from "@/components/shell/copy-store-link";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/cn";
import { StoreAddress } from "@/components/storefront/storefront-store";

const step = cn(
  "flex items-center gap-3 rounded-lg bg-opacity-white-1 py-2 pr-5 pl-3 text-left transition-colors outline-none",
  "hover:bg-opacity-white-2 focus-visible:ring-2 focus-visible:ring-text-inverse",
);

function StepBody({ icon: StepIcon, title, hint, trailing: Trailing }: { icon: Icon; title: string; hint: string; trailing: Icon }) {
  return (
    <>
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-opacity-white-2">
        <StepIcon aria-hidden className="size-5 text-text-inverse" />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="flex items-center gap-1 text-title-sm font-semibold text-text-inverse">
          {title}
          <Trailing aria-hidden className="size-4 shrink-0" />
        </span>
        <span className="text-label-xs font-normal text-opacity-white-6">{hint}</span>
      </span>
    </>
  );
}

const DISMISSED_KEY = "ovashap.getStartedDismissed";

const readDismissed = () => {
  try {
    return localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
};

export function GetStarted() {
  const stored = useSyncExternalStore(() => () => undefined, readDismissed, () => false);
  const [dismissed, setDismissed] = useState(false);
  if (stored || dismissed) return null;

  const setHidden = (value: boolean) => {
    setDismissed(value);
    try {
      localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
    }
  };

  return (
    <section
      aria-label="Get started"
      className="relative isolate overflow-hidden rounded-3xl bg-primary-base px-5 pt-6 pb-6 @3xl:px-8 @3xl:py-7"
    >
      <Image
        src="/patterns/get-started.svg"
        alt=""
        width={1138.797}
        height={971.773}
        unoptimized
        className="pointer-events-none absolute -top-178.5 -left-3.5 -z-10 max-w-none"
      />
      <Image
        src="/illustrations/rocket-launch.svg"
        alt=""
        width={285.427}
        height={312.61}
        unoptimized
        className="pointer-events-none absolute -top-5 right-0 -z-10 hidden max-w-none rotate-[12.17deg] @5xl:block"
      />

      <div className="flex flex-col gap-6 @5xl:pr-62">
        <div className="flex flex-col gap-1 pr-10 @3xl:pr-0">
          <h2 className="text-heading-sm font-semibold text-text-inverse">Get started in 3 easy steps</h2>
          <p className="text-paragraph-sm text-opacity-white-8">
            Your storefront is live at <StoreAddress />. Customers trade at the base rate until you set your own rates.
          </p>
        </div>
        <div className="flex flex-col gap-2 @3xl:flex-row @3xl:flex-wrap">
          <Link href={ROUTES.storefront.branding} className={step}>
            <StepBody icon={Palette} title="Brand your storefront" hint="Choose how to appear to customers." trailing={CaretRight} />
          </Link>
          <Link href={ROUTES.rates} className={step}>
            <StepBody icon={ChartLineUp} title="Set your rates" hint="Add profit margin for sales." trailing={CaretRight} />
          </Link>
          <CopyStoreLink>
            {(copy) => (
              <button type="button" onClick={copy} className={step}>
                <StepBody icon={LinkIcon} title="Share your link" hint="Start making sales now!" trailing={CopySimple} />
              </button>
            )}
          </CopyStoreLink>
        </div>
      </div>

      <button
        type="button"
        aria-label="Hide get started"
        onClick={() => setHidden(true)}
        className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-opacity-white-4 text-text-inverse backdrop-blur-xs transition-colors outline-none hover:bg-opacity-white-6 focus-visible:ring-2 focus-visible:ring-text-inverse @3xl:top-7 @3xl:right-8"
      >
        <X aria-hidden className="size-6" />
      </button>
    </section>
  );
}
