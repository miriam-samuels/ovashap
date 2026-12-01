"use client";

import { CheckCircle, DeviceMobileCamera, DotsThreeVertical, Export, PlusSquare } from "@phosphor-icons/react";
import { useState, useSyncExternalStore } from "react";
import { MenuRow } from "@/components/profile/menu";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { useMerchant } from "@/components/providers/merchant-provider";
import { INSTALL_APP } from "@/content/profile";
import { promptInstall, readInstallState, serverInstallState, subscribeInstall } from "@/lib/install-prompt";

const stepIcons = {
  share: Export,
  menu: DotsThreeVertical,
  add: PlusSquare,
  check: CheckCircle,
} as const;

export function InstallAppRow() {
  const merchant = useMerchant();
  const state = useSyncExternalStore(subscribeInstall, readInstallState, serverInstallState);
  const [guide, setGuide] = useState(false);
  if (state === "installed") return null;

  const install = async () => {
    if (state !== "prompt") return setGuide(true);
    const outcome = await promptInstall();
    if (outcome === "unavailable") setGuide(true);
  };

  const steps = INSTALL_APP.steps[state === "ios" ? "ios" : "manual"];

  return (
    <>
      <MenuRow icon={DeviceMobileCamera} colour="secondary" title={INSTALL_APP.title} description={INSTALL_APP.description(merchant.name)} onClick={install} />
      <BottomSheet
        open={guide}
        onOpenChange={setGuide}
        title={INSTALL_APP.sheetTitle(merchant.name)}
        description={INSTALL_APP.sheetDescription}
        footer={
          <Button size="xl" block onClick={() => setGuide(false)}>
            {INSTALL_APP.done}
          </Button>
        }
      >
        <ol className="flex flex-col gap-3">
          {steps.map((step, index) => {
            const StepIcon = stepIcons[step.icon];
            return (
              <li key={step.text} className="flex items-center gap-3 rounded-2xl bg-bg-surface p-3.5">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-bg-layer text-primary-base">
                  <StepIcon aria-hidden weight="fill" className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-label-xs font-medium text-text-soft">{index + 1}</span>
                  <span className="text-paragraph-sm text-text-strong">{step.text}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </BottomSheet>
    </>
  );
}
