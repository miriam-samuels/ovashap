"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { ROUTES } from "@/constants/routes";
import { TOUR_COPY, TOUR_STEPS } from "@/content/tour";
import { Toast } from "@/components/ui/toast";
import { TourOverlay } from "@/components/tour/tour-overlay";
import { tourStore } from "@/components/tour/tour-store";

export function TourProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(tourStore.subscribe, tourStore.get, tourStore.getServer);
  const pathname = usePathname();
  const router = useRouter();
  const step = state.step === null ? null : TOUR_STEPS[state.step];

  useEffect(() => {
    if (pathname === ROUTES.dashboard && tourStore.get().step === null && tourStore.isNew()) tourStore.start();
  }, [pathname]);

  useEffect(() => {
    if (step && pathname !== step.route) router.push(step.route);
  }, [step, pathname, router]);

  const index = state.step ?? 0;
  const next = useCallback(() => {
    if (index >= TOUR_STEPS.length - 1) tourStore.stop(true);
    else tourStore.go(index + 1);
  }, [index]);
  const back = useCallback(() => tourStore.go(Math.max(0, index - 1)), [index]);
  const skip = useCallback(() => tourStore.stop(false), []);

  return (
    <>
      {children}
      {step ? (
        <TourOverlay
          key={state.step}
          step={step}
          index={index}
          total={TOUR_STEPS.length}
          ready={pathname === step.route}
          onNext={next}
          onBack={back}
          onSkip={skip}
        />
      ) : null}
      <Toast
        open={state.finished}
        onOpenChange={(open) => !open && tourStore.dismissFinished()}
        title={TOUR_COPY.done.title}
        description={TOUR_COPY.done.description}
      />
    </>
  );
}

export const startTour = () => tourStore.start();
