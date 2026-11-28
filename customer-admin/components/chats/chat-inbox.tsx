"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ConsoleButton } from "@/components/ui/console-button";
import { ConsoleSelect, ConsoleTextarea } from "@/components/ui/console-field";
import { ConsoleModal } from "@/components/ui/console-modal";
import { ConsoleSearch, ConsoleTabs } from "@/components/ui/console-table";
import { KeyValues, Overline } from "@/components/ui/detail-modal-parts";
import { EmptyResults } from "@/components/ui/empty-results";
import { ChatIcon } from "@/components/ui/iconly";
import { Status } from "@/components/ui/status";
import { Toast } from "@/components/ui/toast";
import { ROUTES } from "@/constants/routes";
import { CHAT_AGENT, CHAT_RESOLUTIONS, CHATS, type Chat, type ChatMessage } from "@/content/chats";
import { ROLE_LABELS, TEAM } from "@/content/team";
import { TX_STATUS_TONES } from "@/content/transactions";
import { usePendingAction } from "@/hooks/use-pending-action";
import { cn } from "@/lib/cn";

type Tab = "Unassigned" | "Mine" | "All";
type State = { assignee: string | null; closed?: string; messages: ChatMessage[] };

const linkClass = "rounded-xs text-caption-xs text-secondary-base outline-none hover:underline focus-visible:ring-2 focus-visible:ring-secondary-base";

export function ChatInbox({ chatId: initialId }: { chatId?: string }) {
  const router = useRouter();
  const [chatId, setChatId] = useState(initialId);
  const pick = (id: string) => {
    setChatId(id);
    window.history.pushState(null, "", ROUTES.chat(id));
  };
  const [tab, setTab] = useState<Tab>("Mine");
  const [query, setQuery] = useState("");
  const [states, setStates] = useState<Record<string, State>>(() =>
    Object.fromEntries(CHATS.map((chat) => [chat.id, { assignee: chat.assignee, messages: chat.messages }])),
  );
  const [reply, setReply] = useState("");
  const [dialog, setDialog] = useState<"close" | "reassign" | null>(null);
  const [toast, setToast] = useState<{ title: string; description?: string } | null>(null);
  const [sending, runSend] = usePendingAction();
  const [assigning, runAssign] = usePendingAction();

  const open = CHATS.filter((chat) => !states[chat.id].closed);
  const lists: Record<Tab, Chat[]> = {
    Unassigned: open.filter((chat) => states[chat.id].assignee === null),
    Mine: open.filter((chat) => states[chat.id].assignee === CHAT_AGENT),
    All: [...CHATS],
  };
  const q = query.trim().toLowerCase();
  const list = lists[tab].filter((chat) => !q || `${chat.customer} ${chat.preview} ${chat.ref ?? ""}`.toLowerCase().includes(q));
  const chat = CHATS.find((item) => item.id === chatId) ?? (chatId ? undefined : lists[tab][0]);
  const state = chat ? states[chat.id] : undefined;
  const update = (id: string, patch: Partial<State>) => setStates((all) => ({ ...all, [id]: { ...all[id], ...patch } }));
  const first = chat?.customer.split(" ")[0];

  const send = () => {
    if (!chat || !reply.trim()) return;
    const text = reply.trim();
    runSend(() => {
      update(chat.id, { messages: [...states[chat.id].messages, { from: "admin", text, time: "Now", by: CHAT_AGENT }] });
      setReply("");
    });
  };

  return (
    <div className="grid min-h-160 overflow-hidden rounded-card border border-stroke-soft @5xl:grid-cols-[--spacing(53.5)_minmax(0,1fr)_--spacing(53.5)]">
      <aside className={cn("flex min-w-0 flex-col border-stroke-soft @5xl:border-r", chatId && "max-@5xl:hidden")}>
        <ConsoleTabs
          label="Chats"
          className="gap-4 px-3"
          tabs={(["Unassigned", "Mine", "All"] as const).map((value) => ({ value, label: value, count: value === "All" ? undefined : lists[value].length }))}
          value={tab}
          onChange={setTab}
        />
        <div className="p-3">
          <ConsoleSearch value={query} onChange={setQuery} placeholder="Search chats" className="@xl:w-full" />
        </div>
        <ul className="flex-1 overflow-y-auto">
          {list.length ? (
            list.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => pick(item.id)}
                  aria-current={chat?.id === item.id ? "true" : undefined}
                  className={cn(
                    "flex w-full flex-col gap-0.5 border-b text-left border-stroke-row px-3 py-3 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-secondary-base focus-visible:ring-inset",
                    chat?.id === item.id ? "bg-secondary-mute" : "hover:bg-bg-surface",
                  )}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-paragraph-sm font-semibold text-text-strong">{item.customer}</span>
                    <span className="shrink-0 text-caption-xs text-text-sub">{states[item.id].closed ? "Closed" : item.ago}</span>
                  </span>
                  <span className="truncate text-caption-xs text-text-sub">{item.preview}</span>
                  {item.ref ? <span className="text-caption-xs text-secondary-base">{item.ref}</span> : null}
                </button>
              </li>
            ))
          ) : (
            <li>
              <EmptyResults icon={ChatIcon} title={tab === "Unassigned" ? "No one is waiting" : "Your inbox is empty"}>
                {tab === "Unassigned" ? "New chats land here until someone picks them up." : "Pick up a chat from Unassigned to start helping."}
              </EmptyResults>
            </li>
          )}
        </ul>
      </aside>

      {chat && state ? (
        <>
          <section className={cn("flex min-w-0 flex-col", !chatId && "max-@5xl:hidden")}>
            <header className="flex flex-wrap items-center gap-3 border-b border-stroke-soft px-4 py-2.5">
              <div className="flex min-w-48 flex-1 flex-col">
                <span className="text-card-title font-bold text-text-strong">{chat.customer}</span>
                <span className="truncate text-caption-xs text-text-sub">
                  {state.closed
                    ? `Closed · ${state.closed}`
                    : state.assignee === CHAT_AGENT
                      ? `Assigned to you${chat.ref ? ` · opened from ${chat.ref}` : ""}`
                      : state.assignee
                        ? `Assigned to ${state.assignee}`
                        : "Unassigned · waiting 1 min"}
                </span>
              </div>
              {!state.closed && state.assignee === CHAT_AGENT ? (
                <>
                  <ConsoleButton hierarchy="secondary" className="min-w-28" onClick={() => setDialog("reassign")}>
                    Reassign
                  </ConsoleButton>
                  <ConsoleButton className="min-w-28" onClick={() => setDialog("close")}>
                    Close chat
                  </ConsoleButton>
                </>
              ) : null}
              {state.closed ? (
                <ConsoleButton hierarchy="secondary" onClick={() => update(chat.id, { closed: undefined, assignee: CHAT_AGENT })}>
                  Reopen
                </ConsoleButton>
              ) : null}
              <button
                type="button"
                onClick={() => {
                  setChatId(undefined);
                  router.push(ROUTES.chats);
                }}
                className="text-caption-xs text-secondary-base @5xl:hidden"
              >
                All chats
              </button>
            </header>
            <ol className="flex flex-1 flex-col gap-3 overflow-y-auto bg-primary-mute/60 px-4 py-4">
              {state.messages.map((message, index) => (
                <li
                  key={index}
                  className={cn(
                    "flex max-w-[78%] flex-col gap-1",
                    message.from === "admin" ? "items-end self-end" : message.from === "system" ? "self-center" : "self-start",
                  )}
                >
                  <span
                    className={cn(
                      "rounded-lg px-3 py-2 text-paragraph-sm",
                      message.from === "admin"
                        ? "bg-primary-base text-text-inverse"
                        : message.from === "system"
                          ? "bg-bg-layer text-caption-xs text-text-sub"
                          : "bg-bg-layer text-text-strong",
                    )}
                  >
                    {message.text.replace("Gofapay", "Ovashap")}
                  </span>
                  <span className="text-caption-xs text-text-sub">{message.time}</span>
                </li>
              ))}
            </ol>
            {state.closed ? (
              <p className="border-t border-stroke-soft px-4 py-4 text-caption-xs text-text-sub">
                This chat is closed. {first} can reopen it within 7 days.
              </p>
            ) : state.assignee === CHAT_AGENT ? (
              <form
                className="flex items-end gap-3 border-t border-stroke-soft p-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  if (!sending) send();
                }}
              >
                <ConsoleTextarea
                  label={`Reply to ${first}`}
                  value={reply}
                  rows={1}
                  onChange={(event) => setReply(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      if (!sending) send();
                    }
                  }}
                  className="flex-1 [&_label]:min-h-13.5"
                />
                <ConsoleButton type="submit" size="lg" className="w-30" loading={sending} disabled={!reply.trim()}>
                  Send
                </ConsoleButton>
              </form>
            ) : state.assignee === null ? (
              <div className="flex flex-wrap items-center gap-3 border-t border-stroke-soft px-4 py-3">
                <span className="flex-1 text-caption-xs text-text-sub">Assign this chat to yourself to reply.</span>
                <ConsoleButton
                  loading={assigning}
                  onClick={() =>
                    runAssign(() => {
                      update(chat.id, { assignee: CHAT_AGENT });
                      setTab("Mine");
                    })
                  }
                >
                  Assign to me
                </ConsoleButton>
              </div>
            ) : (
              <p className="border-t border-stroke-soft px-4 py-4 text-caption-xs text-text-sub">{state.assignee} is handling this chat.</p>
            )}
          </section>

          <aside className={cn("flex flex-col gap-4 border-stroke-soft p-3 max-@5xl:border-t @5xl:border-l", !chatId && "max-@5xl:hidden")}>
            <KeyValues
              title="Customer"
              rows={[
                ["Name", chat.customer],
                ["ID", chat.customerId],
                ["Phone", chat.phone],
                ["KYC verification", chat.kyc],
              ]}
            />
            <Link href={ROUTES.customer(chat.customerId)} className={cn(linkClass, "w-fit")}>
              Open customer
            </Link>
            {chat.tx ? (
              <div className="flex flex-col gap-2 rounded-card bg-primary-mute p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-caption-main font-semibold text-text-strong">{chat.tx.id}</span>
                  <Status tone={TX_STATUS_TONES[chat.tx.status]}>{chat.tx.status}</Status>
                </div>
                <p className="text-caption-xs text-text-sub">{chat.tx.body}</p>
                <Link href={ROUTES.transaction("GP2611041147")} className={cn(linkClass, "w-fit")}>
                  Open transaction
                </Link>
              </div>
            ) : null}
            <section className="flex flex-col gap-2">
              <Overline>Earlier chats</Overline>
              {[
                ["#CH2610210044", "Closed · Oct 21"],
                ["#CH2609150102", "Closed · Sep 15"],
              ].map(([id, when]) => (
                <div key={id} className="flex justify-between gap-3 text-caption-xs">
                  <span className="text-text-sub">{id}</span>
                  <span className="text-text-strong">{when}</span>
                </div>
              ))}
            </section>
          </aside>
        </>
      ) : (
        <div className="grid place-items-center @5xl:col-span-2">
          <EmptyResults icon={ChatIcon} title="No chat selected">
            Pick a chat on the left.
          </EmptyResults>
        </div>
      )}

      {chat && dialog === "close" ? (
        <CloseChatDialog
          chat={chat}
          onCancel={() => setDialog(null)}
          onDone={(resolution) => {
            update(chat.id, { closed: resolution });
            setDialog(null);
            setToast({ title: "Chat closed", description: resolution });
          }}
        />
      ) : null}
      {chat && dialog === "reassign" ? (
        <ReassignChatDialog
          chat={chat}
          onCancel={() => setDialog(null)}
          onDone={(to) => {
            update(chat.id, { assignee: to });
            setDialog(null);
            setToast({ title: "Chat reassigned", description: `${to} has been notified.` });
          }}
        />
      ) : null}
      <Toast open={toast !== null} onOpenChange={(next) => !next && setToast(null)} title={toast?.title ?? ""} description={toast?.description} />
    </div>
  );
}

function CloseChatDialog({ chat, onCancel, onDone }: { chat: Chat; onCancel: () => void; onDone: (resolution: string) => void }) {
  const [resolution, setResolution] = useState<string>(CHAT_RESOLUTIONS[0]);
  const [note, setNote] = useState("");
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Close chat"
      description={`${chat.customer} will see that the chat is closed and can reopen it within 7 days.`}
      confirm="Close chat"
      busy={pending}
      onConfirm={() => run(() => onDone(resolution))}
    >
      <ConsoleSelect label="Resolution" value={resolution} options={CHAT_RESOLUTIONS.map((value) => ({ value, label: value }))} onChange={setResolution} />
      <ConsoleTextarea label="Anything the next agent should know" value={note} onChange={(event) => setNote(event.target.value)} />
    </ConsoleModal>
  );
}

function ReassignChatDialog({ chat, onCancel, onDone }: { chat: Chat; onCancel: () => void; onDone: (to: string) => void }) {
  const options = TEAM.filter((member) => member.status === "Active" && member.role !== "finance" && member.name !== CHAT_AGENT).map((member) => ({
    value: member.name,
    label: `${member.name} · ${ROLE_LABELS[member.role]}`,
  }));
  const [to, setTo] = useState(options.find((option) => option.value === "Bola Akande")?.value ?? options[0].value);
  const [pending, run] = usePendingAction();
  return (
    <ConsoleModal
      open
      onOpenChange={(next) => !next && onCancel()}
      title="Reassign chat"
      description={`Move the chat with ${chat.customer} to another team member. They are notified and see the full history.`}
      confirm="Reassign"
      busy={pending}
      onConfirm={() => run(() => onDone(to))}
    >
      <ConsoleSelect label="Assign to" value={to} options={options} onChange={setTo} />
    </ConsoleModal>
  );
}
