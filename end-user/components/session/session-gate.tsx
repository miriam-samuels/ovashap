"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMe } from "@/api/auth/auth";
import { useHasTransactionPin } from "@/api/onboarding/onboarding";
import { ScreenLoader } from "@/components/ui/screen-loader";
import { ROUTES } from "@/constants/routes";
import { landingFor } from "@/lib/landing";

const ALLOWED: readonly string[] = [ROUTES.home, ROUTES.onHold];

export function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const me = useMe();
  const pin = useHasTransactionPin();
  const loading = me.isPending || (Boolean(me.data) && pin.isPending);
  const target = loading || me.isError ? null : landingFor(me.data, pin.data);
  const allowed = target !== null && ALLOWED.includes(target);

  useEffect(() => {
    if (target && !allowed) router.replace(target);
  }, [target, allowed, router]);

  if (me.isError) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
        <p className="text-paragraph-md text-text-sub">We couldn’t load your account. Check your connection and try again.</p>
        <button type="button" onClick={() => me.refetch()} className="text-label-md font-semibold text-primary-base">
          Try again
        </button>
      </div>
    );
  }
  return allowed ? children : <ScreenLoader className="min-h-dvh" />;
}
