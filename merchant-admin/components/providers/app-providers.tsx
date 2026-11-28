"use client";

import { QueryProvider } from "@/components/providers/query-provider";
import { RouteProgress } from "@/components/ui/route-progress";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <QueryProvider>
      <RouteProgress />
      {children}
    </QueryProvider>
  );
}
