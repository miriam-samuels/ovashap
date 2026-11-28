"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const START = "route-progress:start";

export function startRouteProgress() {
  window.dispatchEvent(new Event(START));
}

export function RouteProgress() {
  const pathname = usePathname();
  const [from, setFrom] = useState<string | null>(null);

  useEffect(() => {
    const start = () => setFrom(window.location.pathname);
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest("a");
      if (!link || link.target === "_blank" || link.hasAttribute("download")) return;
      const url = new URL(link.href, window.location.href);
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return;
      start();
    };
    window.addEventListener(START, start);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(START, start);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (from === null || from !== pathname) return null;
  return (
    <div role="progressbar" aria-label="Loading page" className="pointer-events-none fixed inset-x-0 top-0 z-100 h-0.5 overflow-hidden">
      <div className="h-full w-1/3 animate-route-progress bg-primary-base" />
    </div>
  );
}
