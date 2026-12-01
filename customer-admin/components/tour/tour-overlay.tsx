"use client";

import { useEffect, useId, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { TOUR_CHAPTERS, TOUR_COPY, type TourStep, type TourTarget } from "@/content/tour";

type Box = { x: number; y: number; w: number; h: number; vw: number; vh: number };
type Side = "right" | "bottom" | "top";

const RING = 4;
const GAP = 16;
const EDGE = 16;
const CARD = 340;
const CARD_HEIGHT = 210;
const ARROW_INSET = 34;
const ARROW_HALF = 7;

function findTarget({ selector, text }: TourTarget) {
  const matches = [...document.querySelectorAll<HTMLElement>(selector)];
  return matches.find((el) => !text || (el.textContent ?? "").trim().startsWith(text)) ?? null;
}

function isOnScreen(rect: DOMRect) {
  return rect.width > 0 && rect.height > 0 && rect.right > 0 && rect.left < window.innerWidth;
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), Math.max(min, max));

const sameBox = (a: Box, b: Box) =>
  a.x === b.x && a.y === b.y && a.w === b.w && a.h === b.h && a.vw === b.vw && a.vh === b.vh;

function place(box: Box) {
  const width = Math.min(CARD, box.vw - EDGE * 2);
  const centerX = box.x + box.w / 2;
  const centerY = box.y + box.h / 2;
  if (box.x + box.w + GAP + width <= box.vw - EDGE && box.w < box.vw / 2) {
    const top = clamp(centerY - ARROW_INSET, EDGE, box.vh - EDGE - CARD_HEIGHT);
    return { side: "right" as Side, card: { left: box.x + box.w + GAP, top, width }, arrow: centerY - top };
  }
  const left = clamp(centerX - width / 2, EDGE, box.vw - EDGE - width);
  const arrow = clamp(centerX - left, ARROW_INSET, width - ARROW_INSET);
  const roomBelow = box.vh - (box.y + box.h) - GAP - EDGE;
  if (roomBelow >= CARD_HEIGHT || box.y < CARD_HEIGHT + GAP + EDGE) {
    return { side: "bottom" as Side, card: { left, top: box.y + box.h + GAP, width }, arrow };
  }
  return { side: "top" as Side, card: { left, bottom: box.vh - box.y + GAP, width }, arrow };
}

const arrowPosition = {
  right: (offset: number) => ({ left: -ARROW_HALF, top: offset - ARROW_HALF }),
  bottom: (offset: number) => ({ top: -ARROW_HALF, left: offset - ARROW_HALF }),
  top: (offset: number) => ({ bottom: -ARROW_HALF, left: offset - ARROW_HALF }),
} as const;

type TourOverlayProps = {
  step: TourStep & { chapter: number };
  index: number;
  total: number;
  ready: boolean;
  onBack: () => void;
  onNext: () => void;
  onSkip: () => void;
};

export function TourOverlay(props: TourOverlayProps) {
  const [box, setBox] = useState<Box | "missing" | null>(null);
  const { step, ready } = props;

  useEffect(() => {
    if (!ready) return;
    let frame = 0;
    let scrolled = false;
    const started = performance.now();
    const tick = () => {
      const el = findTarget(step.target);
      const rect = el?.getBoundingClientRect();
      if (el && rect && isOnScreen(rect)) {
        if (!scrolled) {
          scrolled = true;
          if (rect.top < 0 || rect.bottom > window.innerHeight) el.scrollIntoView({ block: "center" });
        }
        const next: Box = {
          x: Math.round(rect.left - RING),
          y: Math.round(rect.top - RING),
          w: Math.round(rect.width + RING * 2),
          h: Math.round(rect.height + RING * 2),
          vw: window.innerWidth,
          vh: window.innerHeight,
        };
        setBox((prev) => (prev && prev !== "missing" && sameBox(prev, next) ? prev : next));
      } else if (el || performance.now() - started > 3000) {
        setBox((prev) => (prev === "missing" ? prev : "missing"));
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [step, ready]);

  return createPortal(
    <div className="fixed inset-0 z-80">
      {box && box !== "missing" ? (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-lg border-2 border-primary-base"
          style={{ left: box.x, top: box.y, width: box.w, height: box.h, boxShadow: "0 0 0 100vmax var(--color-overlay)" }}
        />
      ) : (
        <div aria-hidden className="fixed inset-0 bg-overlay" />
      )}
      {box ? <TourCard {...props} box={box} /> : null}
    </div>,
    document.body,
  );
}

function TourCard({ step, index, total, onBack, onNext, onSkip, box }: TourOverlayProps & { box: Box | "missing" }) {
  const titleId = useId();
  const bodyId = useId();
  const last = index === total - 1;
  const placement = box === "missing" ? null : place(box);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onSkip();
      if (event.key === "ArrowRight") onNext();
      if (event.key === "ArrowLeft" && index > 0) onBack();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, onBack, onNext, onSkip]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      className={cn(
        "fixed flex flex-col gap-4 rounded-lg bg-bg-default p-5 shadow-lg dark:ring-1 dark:ring-stroke-soft",
        !placement && "inset-x-4 top-1/2 mx-auto max-w-85 -translate-y-1/2",
      )}
      style={placement?.card}
    >
      {placement ? (
        <span aria-hidden className="absolute size-3.5 rotate-45 rounded-xs bg-bg-default" style={arrowPosition[placement.side](placement.arrow)} />
      ) : null}
      <div className="flex items-center gap-3">
        <div aria-hidden className="flex flex-1 gap-1">
          {Array.from({ length: TOUR_CHAPTERS }, (_, chapter) => (
            <span key={chapter} className={cn("h-1 flex-1 rounded-full", chapter <= step.chapter ? "bg-primary-base" : "bg-bg-layer")} />
          ))}
        </div>
        <span className="shrink-0 text-caption-md font-medium text-text-soft">{TOUR_COPY.of(index + 1, total)}</span>
      </div>
      <div className="relative flex flex-col gap-1">
        <h2 id={titleId} className="text-title-sm font-semibold text-text-strong">
          {step.title}
        </h2>
        <p id={bodyId} className="text-paragraph-sm text-text-sub">
          {step.body}
        </p>
      </div>
      <div className="relative flex items-center gap-2">
        {last ? null : (
          <Button hierarchy="muted" size="sm" className="bg-transparent" onClick={onSkip}>
            {TOUR_COPY.skip}
          </Button>
        )}
        <span className="flex-1" />
        {index > 0 ? (
          <Button hierarchy="muted" size="sm" onClick={onBack}>
            {TOUR_COPY.back}
          </Button>
        ) : null}
        <Button hierarchy="primary" size="sm" autoFocus onClick={onNext}>
          {last ? TOUR_COPY.finish : TOUR_COPY.next}
        </Button>
      </div>
    </div>
  );
}
