"use client";

import QRCode from "qrcode";
import { useMemo } from "react";
import { cn } from "@/lib/cn";

export function QrCode({ value, label, className }: { value: string; label: string; className?: string }) {
  const { path, size } = useMemo(() => {
    const { modules } = QRCode.create(value, { errorCorrectionLevel: "L" });
    let d = "";
    for (let row = 0; row < modules.size; row++) {
      for (let col = 0; col < modules.size; col++) {
        if (modules.get(row, col)) d += `M${col} ${row}h1v1h-1z`;
      }
    }
    return { path: d, size: modules.size };
  }, [value]);
  return (
    <svg viewBox={`0 0 ${size} ${size}`} role="img" aria-label={label} className={cn("shrink-0", className)}>
      <path d={path} fill="black" shapeRendering="crispEdges" />
    </svg>
  );
}
