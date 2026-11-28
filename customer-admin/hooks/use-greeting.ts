"use client";

import { useSyncExternalStore } from "react";

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

const subscribe = () => () => {};

export function useGreeting(): string | null {
  return useSyncExternalStore(subscribe, greeting, () => null);
}
