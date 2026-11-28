"use client";

import { Backspace } from "@phosphor-icons/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export const PIN_LENGTH = 4;
const PIN_SETTLE_MS = 150;

const DELETE = "delete";
const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", DELETE] as const;

export function usePinEntry(onComplete: (pin: string, clear: () => void) => void, { length = PIN_LENGTH, listening = true } = {}) {
  const [pin, setPin] = useState("");
  const done = useRef(onComplete);
  useEffect(() => {
    done.current = onComplete;
  });

  const press = (key: string) =>
    setPin((current) => {
      if (key === DELETE) return current.slice(0, -1);
      if (current.length >= length) return current;
      return current + key;
    });

  useEffect(() => {
    if (pin.length !== length) return;
    const timer = setTimeout(() => done.current(pin, () => setPin("")), PIN_SETTLE_MS);
    return () => clearTimeout(timer);
  }, [pin, length]);

  useEffect(() => {
    if (!listening) return;
    const onKey = (event: KeyboardEvent) => {
      if (/^\d$/.test(event.key)) press(event.key);
      else if (event.key === "Backspace") press(DELETE);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return { pin, press, reset: () => setPin("") };
}

const dotTones = { empty: "bg-bg-subtle", filled: "bg-primary-base", error: "bg-error-base" } as const;

function dotTone(index: number, entered: number, error: boolean): keyof typeof dotTones {
  if (error) return "error";
  return index < entered ? "filled" : "empty";
}

export function PinDots({ value, length = PIN_LENGTH, error = false }: { value: string; length?: number; error?: boolean }) {
  return (
    <div role="status" aria-label={`${value.length} of ${length} digits entered`} className="flex justify-center gap-4">
      {Array.from({ length }, (_, index) => (
        <span
          key={index}
          className={cn("size-3.5 rounded-full transition-colors", dotTones[dotTone(index, value.length, error)])}
        />
      ))}
    </div>
  );
}

export function Keypad({ onKey, disabled = false }: { onKey: (key: string) => void; disabled?: boolean }) {
  return (
    <div className={cn("grid grid-cols-3 gap-2.5", disabled && "pointer-events-none opacity-40")}>
      {KEYS.map((key, index) =>
        key ? (
          <button
            key={key}
            type="button"
            aria-label={key === DELETE ? "Delete" : undefined}
            onClick={() => onKey(key)}
            className="grid h-15 place-items-center rounded-2xl bg-bg-layer text-heading-sm font-medium text-text-strong outline-none transition-colors select-none hover:bg-bg-subtle focus-visible:ring-2 focus-visible:ring-primary-base active:bg-bg-subtle"
          >
            {key === DELETE ? <Backspace aria-hidden className="size-6" /> : key}
          </button>
        ) : (
          <span key={`blank-${index}`} />
        ),
      )}
    </div>
  );
}
