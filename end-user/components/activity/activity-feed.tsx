"use client";

import { ClockCounterClockwise, MagnifyingGlass } from "@phosphor-icons/react";
import { useState } from "react";
import { ActivityList } from "@/components/wallet/activity-list";
import { useWallet } from "@/components/wallet/wallet-store";
import { BottomSheet } from "@/components/ui/bottom-sheet";
import { Button } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { DateField, TextField } from "@/components/ui/form-controls";
import { type Activity, type ActivityStatus, DEPOSIT_COINS, inActivity, listStatus } from "@/content/wallet";
import { dayLabel } from "@/lib/activity";
import type { Coin } from "@/types/dashboard";
import { SkeletonRows } from "@/components/ui/skeleton";
import { useActivityList } from "@/api/wallet/wallet";

const TYPES = ["All", "Deposits", "Sales", "Withdrawals"] as const;
type TypeFilter = (typeof TYPES)[number];
const KIND_OF: Record<Activity["kind"], TypeFilter> = { deposit: "Deposits", sale: "Sales", withdrawal: "Withdrawals" };
const STATUSES: readonly ActivityStatus[] = ["Processing", "Confirming", "Completed", "Failed", "Disputed"];

type Filters = { type: TypeFilter; status: readonly ActivityStatus[]; coin: readonly Coin[]; from: string; to: string };
const NO_FILTERS: Filters = { type: "All", status: [], coin: [], from: "", to: "" };
const today = () => new Date().toISOString().slice(0, 10);

function matches(item: Activity, query: string, filters: Filters) {
  if (query && !item.id.toLowerCase().includes(query.toLowerCase())) return false;
  if (filters.type !== "All" && KIND_OF[item.kind] !== filters.type) return false;
  if (filters.status.length && !filters.status.includes(listStatus(item))) return false;
  if (filters.coin.length && !filters.coin.includes(item.coin)) return false;
  if (filters.from && item.date < filters.from) return false;
  if (filters.to && item.date > filters.to) return false;
  return true;
}

const heading = dayLabel;

const toggle = <T,>(list: readonly T[], value: T) => (list.includes(value) ? list.filter((item) => item !== value) : [...list, value]);

function chipLabel<T extends string>(values: readonly T[], empty: string) {
  if (values.length === 0) return empty;
  if (values.length === 1) return values[0];
  return `${empty} · ${values.length}`;
}

export function ActivityFeed() {
  const activityLoading = useActivityList().isPending;
  const { activity } = useWallet();
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [draft, setDraft] = useState<Filters>(NO_FILTERS);
  const [open, setOpen] = useState(false);

  const all = activity.filter(inActivity);
  const shown = all.filter((item) => matches(item, query.trim(), filters));
  const preview = all.filter((item) => matches(item, query.trim(), draft)).length;
  const days = [...new Set(shown.map((item) => item.date))];
  const openSheet = () => {
    setDraft(filters);
    setOpen(true);
  };
  const dated = filters.from || filters.to;

  return (
    <div className="flex flex-col gap-4 px-5 pt-5">
      <h1 className="text-heading-sm font-semibold text-text-strong">Activity</h1>
      <TextField
        label="Search by ID"
        hideLabel
        placeholder="Search by ID"
        leadingIcon={MagnifyingGlass}
        leadingTone="strong"
        inputMode="search"
        autoComplete="off"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        <Chip selected onClick={openSheet}>
          {filters.type === "All" ? "All types" : filters.type}
        </Chip>
        <Chip selected={filters.status.length > 0} onClick={openSheet}>
          {chipLabel(filters.status, "Status")}
        </Chip>
        <Chip selected={filters.coin.length > 0} onClick={openSheet}>
          {filters.coin.length ? filters.coin.join(", ") : "Coin"}
        </Chip>
        <Chip selected={Boolean(dated)} onClick={openSheet}>
          Date
        </Chip>
      </div>

      {shown.length > 0 ? (
        days.map((date) => (
          <section key={date} className="flex flex-col gap-2">
            <h2 className="text-overline-sm font-semibold text-text-soft uppercase">{heading(date)}</h2>
            <ActivityList items={shown.filter((item) => item.date === date)} density="tight" stamp="time" />
          </section>
        ))
      ) : activityLoading ? (
        <SkeletonRows rows={6} className="-mx-4" />
      ) : (
        <div role="status" className="flex flex-col items-center gap-3 px-5 pt-16 text-center">
          <span className="grid size-18 place-items-center rounded-full bg-bg-layer text-text-soft">
            <ClockCounterClockwise aria-hidden className="size-8" />
          </span>
          <p className="text-heading-xs font-semibold text-text-strong">{all.length ? "No matches" : "Nothing here yet"}</p>
          <p className="text-paragraph-sm text-text-sub">
            {all.length ? "Try another ID, or clear the filters." : "Your deposits, sales and withdrawals will show up here."}
          </p>
        </div>
      )}

      <BottomSheet
        open={open}
        onOpenChange={setOpen}
        title="Filter activity"
        className="gap-5"
        onSubmit={() => {
          setFilters(draft);
          setOpen(false);
        }}
        footer={
          <div className="flex gap-3">
            <Button size="lg" hierarchy="subtle" className="flex-1" onClick={() => setDraft(NO_FILTERS)}>
              Reset
            </Button>
            <Button
              type="submit"
              size="lg"
              className="flex-1"
            >
              Show {preview} {preview === 1 ? "result" : "results"}
            </Button>
          </div>
        }
      >
        <FilterGroup title="Type">
          {TYPES.map((type) => (
            <Chip key={type} selected={draft.type === type} onClick={() => setDraft({ ...draft, type })}>
              {type}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup title="Status">
          {STATUSES.map((status) => (
            <Chip key={status} selected={draft.status.includes(status)} onClick={() => setDraft({ ...draft, status: toggle(draft.status, status) })}>
              {status}
            </Chip>
          ))}
        </FilterGroup>
        <FilterGroup title="Coin">
          {DEPOSIT_COINS.map((coin) => (
            <Chip key={coin} selected={draft.coin.includes(coin)} onClick={() => setDraft({ ...draft, coin: toggle(draft.coin, coin) })}>
              {coin}
            </Chip>
          ))}
        </FilterGroup>
        <div className="flex flex-col gap-2.5">
          <h3 className="text-label-md font-semibold text-text-strong">Date range</h3>
          <div className="grid grid-cols-2 gap-3">
            <DateField label="From" hideLabel optional placeholder="From" max={draft.to || today()} value={draft.from} onChange={(from) => setDraft({ ...draft, from })} />
            <DateField label="To" hideLabel optional placeholder="To" min={draft.from || undefined} max={today()} value={draft.to} onChange={(to) => setDraft({ ...draft, to })} />
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={title} className="flex flex-col gap-2.5">
      <h3 className="text-label-md font-semibold text-text-strong">{title}</h3>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
