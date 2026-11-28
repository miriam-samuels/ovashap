"use client";

import { ArrowDown, ArrowUpRight, Bell, ChatCircleDots, CheckCircle, HandCoins, ShieldCheck, XCircle } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import NotFound from "@/app/not-found";
import { FlowScreen } from "@/components/layout/flow-screen";
import { useNotices } from "@/components/notifications/notice-store";
import { Button } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { SectionLabel } from "@/components/ui/section-label";
import { ROUTES } from "@/constants/routes";
import { NOTICE_GROUPS, type NoticeIcon } from "@/content/notifications";
import { cn } from "@/lib/cn";
import { SkeletonRows } from "@/components/ui/skeleton";

const ICONS: Record<NoticeIcon, Icon> = {
  sale: HandCoins,
  chat: ChatCircleDots,
  deposit: ArrowDown,
  failed: XCircle,
  security: ShieldCheck,
  withdrawal: ArrowUpRight,
  approved: CheckCircle,
};

export function NotificationFeed({ empty = false }: { empty?: boolean }) {
  const { notices: all, unread, markRead, markAllRead, loading } = useNotices();
  const notices = empty ? [] : all;

  return (
    <FlowScreen
      back={ROUTES.home}
      backHistory
      gap={4}
      title="Notifications"
      backAction={
        unread && !empty ? (
          <button type="button" onClick={markAllRead} className="text-label-md font-semibold text-primary-base outline-none hover:text-primary-dark focus-visible:underline">
            Mark all read
          </button>
        ) : null
      }
    >
      {loading && !empty ? <SkeletonRows rows={5} className="-mx-4" /> : null}
      {notices.length === 0 && (!loading || empty) ? (
        <div role="status" className="flex flex-col items-center gap-3 pt-30 text-center">
          <span className="mb-1 grid size-18 place-items-center rounded-full bg-bg-layer text-text-soft">
            <Bell aria-hidden className="size-8" />
          </span>
          <p className="text-title-lg font-semibold text-text-strong">You’re all caught up</p>
          <p className="text-paragraph-sm text-text-sub">We’ll let you know here and by email when a sale, deposit or chat needs you.</p>
        </div>
      ) : null}
      {NOTICE_GROUPS.map((group) => {
        const list = notices.filter((notice) => notice.group === group);
        if (list.length === 0) return null;
        return (
          <section key={group} aria-label={group} className="flex flex-col">
            <SectionLabel className="pb-2">{group}</SectionLabel>
            <ul className="flex flex-col">
              {list.map((notice) => (
                <li key={notice.id}>
                  <Link
                    href={ROUTES.notice(notice.id)}
                    onClick={() => markRead(notice.id)}
                    className={cn(
                      "flex gap-3 py-3.5 transition-opacity outline-none focus-visible:ring-2 focus-visible:ring-primary-base",
                      !notice.unread && "opacity-55",
                    )}
                  >
                    <IconTile icon={ICONS[notice.icon]} tone={notice.tone} size="md" />
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="min-w-0 flex-1 text-label-md font-semibold text-text-strong">{notice.title}</span>
                        <span className="shrink-0 text-caption-md text-text-soft">{notice.time}</span>
                        {notice.unread ? (
                          <span className="size-2 shrink-0 rounded-full bg-primary-base">
                            <span className="sr-only">Unread</span>
                          </span>
                        ) : null}
                      </span>
                      <span className="mt-0.5 block text-paragraph-sm text-text-sub">{notice.line}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </FlowScreen>
  );
}

export function NotificationDetail({ id }: { id: string }) {
  const { notices, loading } = useNotices();
  const notice = notices.find((entry) => entry.id === id);
  if (!notice) return loading ? null : <NotFound />;

  return (
    <FlowScreen
      back={ROUTES.notifications}
      backHistory
      pinFooter
      footer={
        <Button asChild size="xl" block>
          <Link href={notice.href}>{notice.cta}</Link>
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        <IconTile icon={ICONS[notice.icon]} tone={notice.tone} size="lg" />
        <div className="flex flex-col gap-1.5">
          <h1 className="text-heading-sm font-semibold text-text-strong">{notice.title}</h1>
          <p className="text-caption-md text-text-soft">{notice.when}</p>
        </div>
      </div>
      <p className="text-paragraph-sm text-text-sub">{notice.body}</p>
      {notice.details.length > 0 ? (
        <dl className="flex flex-col gap-3 rounded-xl bg-bg-surface p-4 text-paragraph-sm">
          {notice.details.map(([label, value]) => (
            <div key={label} className="flex flex-wrap items-start justify-between gap-x-3">
              <dt className="text-text-sub">{label}</dt>
              <dd className="ml-auto text-right font-medium text-text-strong">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </FlowScreen>
  );
}
