"use client";

import { Minus, Plus } from "@phosphor-icons/react";
import { Accordion as Primitive } from "radix-ui";
import { cn } from "@/lib/cn";

export function Accordion({ defaultValue, className, children }: { defaultValue?: string; className?: string; children: React.ReactNode }) {
  return (
    <Primitive.Root type="single" collapsible defaultValue={defaultValue} className={cn("flex flex-col gap-3", className)}>
      {children}
    </Primitive.Root>
  );
}

export function AccordionItem({ value, question, children }: { value: string; question: string; children: React.ReactNode }) {
  return (
    <Primitive.Item
      value={value}
      className="group rounded-2xl border border-stroke-soft bg-bg-default transition-colors data-[state=open]:border-primary-outline"
    >
      <Primitive.Header>
        <Primitive.Trigger className="flex w-full items-center gap-4 rounded-2xl px-5 py-5 text-left outline-none group-data-[state=open]:pb-3 focus-visible:ring-2 focus-visible:ring-primary-base md:px-7 md:py-6 md:group-data-[state=open]:pb-3">
          <span className="flex-1 text-label-lg font-semibold text-text-strong md:text-title-md">{question}</span>
          <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-bg-subtle text-text-strong transition-colors group-data-[state=open]:bg-primary-base group-data-[state=open]:text-white">
            <Plus aria-hidden className="size-4 group-data-[state=open]:hidden" />
            <Minus aria-hidden className="hidden size-4 group-data-[state=open]:block" />
          </span>
        </Primitive.Trigger>
      </Primitive.Header>
      <Primitive.Content className="overflow-hidden">
        <p className="px-5 pb-5 text-body-lg text-text-sub md:px-7 md:pb-6">{children}</p>
      </Primitive.Content>
    </Primitive.Item>
  );
}
