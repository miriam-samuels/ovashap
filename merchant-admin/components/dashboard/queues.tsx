import { ArrowRight, CaretRight } from "@phosphor-icons/react/ssr";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { IconTile } from "@/components/ui/icon-tile";
import type { Queue } from "@/types/dashboard";

export function Queues({ queues }: { queues: readonly Queue[] }) {
  return (
    <section aria-label="Queues" className="grid gap-4 @4xl:grid-cols-3">
      {queues.map((queue) => (
        <Card key={queue.id} className="min-w-0 gap-3.5 p-5 @3xl:p-6">
          <div className="flex items-center gap-2.5">
            <IconTile icon={queue.icon} tone={queue.tone} size="md" />
            <h2 className="min-w-0 flex-1 text-label-md font-semibold text-text-strong">
              {queue.title}
            </h2>
            <Badge tone={queue.tone} variant="solid" size="sm" className="min-w-6">
              {queue.count}
            </Badge>
          </div>

          <ul className="flex flex-col gap-3.5">
            {queue.items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.href}
                  className="flex items-center gap-2 rounded-lg bg-bg-surface px-3 py-2.5 transition-colors outline-none hover:bg-bg-layer focus-visible:ring-2 focus-visible:ring-primary-base"
                >
                  <span className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-label-sm font-semibold text-text-strong">
                      {item.title}
                    </span>
                    <span className="truncate text-caption-md text-text-soft">
                      {item.meta}
                    </span>
                  </span>
                  <CaretRight aria-hidden className="size-3.5 shrink-0 text-text-soft" />
                </Link>
              </li>
            ))}
          </ul>

          <Button
            asChild
            hierarchy="tertiary"
            size="sm"
            trailingIcon={ArrowRight}
            className="self-start"
          >
            <Link href={queue.action.href}>{queue.action.label}</Link>
          </Button>
        </Card>
      ))}
    </section>
  );
}
