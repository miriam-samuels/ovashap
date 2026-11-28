import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { RetryButton } from "@/components/pwa/retry-button";

export const metadata: Metadata = { title: "Offline" };

export default function OfflinePage() {
  return (
    <Container className="flex flex-1 flex-col items-start justify-center gap-4 py-24">
      <h1 className="text-heading-xs font-semibold">You’re offline</h1>
      <p className="max-w-sm text-paragraph-md text-foreground-muted">
        Check your connection and try again.
      </p>
      <RetryButton />
    </Container>
  );
}
