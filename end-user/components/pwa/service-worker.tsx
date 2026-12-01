"use client";

import { useEffect } from "react";
import { listenForInstall } from "@/lib/install-prompt";

export function ServiceWorker() {
  useEffect(() => {
    listenForInstall();
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error: unknown) => {
        console.error("Service worker registration failed:", error);
      });
  }, []);

  return null;
}
