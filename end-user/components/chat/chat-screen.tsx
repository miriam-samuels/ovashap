"use client";

import { shortId } from "@/lib/short-id";
import { Camera, CaretLeft, File, Image as ImageIcon, Paperclip, PaperPlaneRight } from "@phosphor-icons/react";
import type { Icon } from "@phosphor-icons/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import NotFound from "@/app/not-found";
import { useChats } from "@/components/chat/chat-store";
import { MessageBubble } from "@/components/chat/message-bubble";
import { useBackClick } from "@/components/layout/back-link";
import { ACTIVITY_TILES } from "@/components/wallet/activity-list";
import { useWallet } from "@/components/wallet/wallet-store";
import { Badge } from "@/components/ui/badge";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { TextField } from "@/components/ui/form-controls";
import { IconButton } from "@/components/ui/icon-button";
import { IconTile } from "@/components/ui/icon-tile";
import { MerchantLogo } from "@/components/ui/merchant-logo";
import { ROUTES } from "@/constants/routes";
import { useChatMessages } from "@/api/chats/chats";
import { ATTACH_SOURCES, type AttachSource } from "@/content/chats";
import { type Activity, listStatus, STATUS_SOLID, STATUS_TONES } from "@/content/wallet";
import { dayLabel, describeActivity } from "@/lib/activity";
import { useMerchant } from "@/components/providers/merchant-provider";

const SOURCE_ICONS: Record<AttachSource, Icon> = { camera: Camera, library: ImageIcon, file: File };

function pinnedStatus(item: Activity, resolved: boolean) {
  if (resolved && item.kind === "sale" && item.status === "Disputed") return item.before ?? "Completed";
  return listStatus(item);
}

export function ChatScreen({ id }: { id: string }) {
  const merchant = useMerchant();
  const { chats, pendingFor, send, attach, remove, markRead } = useChats();
  const { activity, loading } = useWallet();
  const item = activity.find((entry) => entry.id === id);
  const chat = chats.find((entry) => entry.id === id);
  const thread = useChatMessages(chat?.chatId).data;
  const [draft, setDraft] = useState("");
  const [attaching, setAttaching] = useState(false);
  const [wrote, setWrote] = useState(false);
  const picker = useRef<HTMLInputElement>(null);
  const onBack = useBackClick(true);

  const messages = [...(thread ?? chat?.messages ?? []), ...pendingFor(id)];
  const resolved = chat?.status === "Resolved" && !wrote;

  useEffect(() => {
    if (chat?.unread) markRead(id);
  }, [chat?.unread, id, markRead]);

  useEffect(() => {
    window.scrollTo({ top: document.documentElement.scrollHeight });
  }, [messages.length, resolved]);

  if (!item) return loading ? null : <NotFound />;

  const { title, value } = describeActivity(item);
  const tile = ACTIVITY_TILES[item.kind];
  const status = pinnedStatus(item, resolved);

  const choose = (source: AttachSource) => {
    const input = picker.current;
    if (!input) return;
    input.accept = ATTACH_SOURCES[source].accept;
    if (ATTACH_SOURCES[source].capture) input.setAttribute("capture", "environment");
    else input.removeAttribute("capture");
    setAttaching(false);
    input.click();
  };

  return (
    <div className="flex flex-1 flex-col">
      <div className="sticky top-0 z-10 flex flex-col bg-bg-default">
        <header className="flex items-center gap-3 px-5 pt-5 pb-3">
          <IconButton asChild icon={CaretLeft} label="Back" size="sm-plus">
            <Link href={ROUTES.chats} onClick={onBack} />
          </IconButton>
          <MerchantLogo size="md" initials={merchant.initials} src={merchant.logoSrc} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <h1 className="truncate text-title-md font-semibold text-text-strong">{merchant.name}</h1>
            <p className="truncate text-paragraph-xs text-text-sub">{merchant.replyTime}</p>
          </div>
        </header>
        <div className="px-5 pb-2">
          <Link
            href={ROUTES.activityItem(item.id)}
            className="flex items-center gap-3 rounded-xl bg-bg-surface px-3.5 py-3 outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
          >
            <IconTile icon={tile.icon} tone={tile.tone} size="md" />
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="truncate text-label-md font-semibold text-text-strong">{title}</span>
              <span className="truncate text-paragraph-xs text-text-sub">
                {item.kind === "sale" ? `${value.replace(/^[+−]/, "")} · ${shortId(item.id)}` : shortId(item.id)}
              </span>
            </span>
            <Badge tone={STATUS_TONES[status]} variant={STATUS_SOLID.includes(status) ? "solid" : "soft"} size="sm">
              {status}
            </Badge>
          </Link>
        </div>
      </div>

      <ol aria-label="Messages" className="flex flex-1 flex-col justify-end gap-3 px-5 py-3">
        {messages.map((message, index) => (
          <li key={message.id} className="flex flex-col gap-3">
            {index === 0 || messages[index - 1].date !== message.date ? <SystemPill>{dayLabel(message.date)}</SystemPill> : null}
            <MessageBubble message={message} onRemove={() => remove(id, message.id)} />
          </li>
        ))}
        {resolved && !messages.some((m) => m.from === "system" && /resolved/i.test(m.text ?? "")) ? (
          <li className="flex flex-col">
            <SystemPill>This chat was marked resolved</SystemPill>
          </li>
        ) : null}
      </ol>

      <form
        className="sticky bottom-0 flex items-center gap-2.5 bg-bg-default px-4 pt-2.5 pb-7"
        onSubmit={(event) => {
          event.preventDefault();
          const text = draft.trim();
          if (!text) return;
          send(id, text);
          setDraft("");
          setWrote(true);
        }}
      >
        <IconButton type="button" icon={Paperclip} label="Attach" tone="muted" size="lg" onClick={() => setAttaching(true)} />
        <TextField
          label="Message"
          hideLabel
          placeholder="Type a message"
          autoComplete="off"
          enterKeyHint="send"
          className="min-w-0 flex-1"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
        />
        <IconButton type="submit" icon={PaperPlaneRight} label="Send" tone="primary" size="lg" />
      </form>

      <input
        ref={picker}
        type="file"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          event.target.value = "";
          if (!file) return;
          attach(id, file);
          setWrote(true);
        }}
      />
      <BottomSheet open={attaching} onOpenChange={setAttaching} title="Attach">
        <ul className="flex flex-col gap-1">
          {(Object.keys(ATTACH_SOURCES) as AttachSource[]).map((source) => (
            <li key={source}>
              <button
                type="button"
                onClick={() => choose(source)}
                className="flex w-full items-center gap-3 rounded-lg py-3 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary-base"
              >
                <IconTile icon={SOURCE_ICONS[source]} tone="primary" size="md" />
                <span className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-label-md font-semibold text-text-strong">{ATTACH_SOURCES[source].title}</span>
                  <span className="text-paragraph-xs text-text-sub">{ATTACH_SOURCES[source].description}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="text-center text-paragraph-xs text-text-soft">Up to 25 MB per file</p>
      </BottomSheet>
    </div>
  );
}

function SystemPill({ children }: { children: React.ReactNode }) {
  return <p className="self-center rounded-full bg-bg-surface px-3 py-1.5 text-label-xs font-medium text-text-sub">{children}</p>;
}
