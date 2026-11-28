"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useMe } from "@/api/auth/auth";
import { Button } from "@/components/ui/button";
import { ScreenLoader } from "@/components/ui/screen-loader";
import { ROUTES } from "@/constants/routes";

export function SessionGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: user, isPending, isError, isFetching, refetch } = useMe();
  const allowed = !isPending && !isError && user?.role === "ADMIN";

  useEffect(() => {
    if (!isPending && !isError && !allowed) router.replace(ROUTES.auth.signIn);
  }, [isPending, isError, allowed, router]);

  if (isError) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-paragraph-md text-text-sub">We couldn’t load your account. Check your connection and try again.</p>
        <Button loading={isFetching} onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }
  return allowed ? children : <ScreenLoader className="min-h-dvh" />;
}
