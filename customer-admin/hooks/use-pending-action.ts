"use client";

import { useCallback, useTransition } from "react";

const WAIT_MS = 700;

export function usePendingAction(): [pending: boolean, run: (done: () => void) => void] {
  const [pending, start] = useTransition();
  const run = useCallback(
    (done: () => void) =>
      start(async () => {
        await new Promise((resolve) => setTimeout(resolve, WAIT_MS));
        start(done);
      }),
    [],
  );
  return [pending, run];
}
