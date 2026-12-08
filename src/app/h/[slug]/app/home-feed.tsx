"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import { CATEGORIES, SETTLEMENT_EMOJI, categoryEmoji, fmtSGD } from "@/lib/constants";
import {
  DEFAULT_FEED_QUERY,
  dayLabel,
  groupByAddedDay,
  type FeedItem,
  type FeedQuery,
  type FeedSort,
  type FeedType,
} from "@/lib/activity";
import { loadMoreActivity } from "./feed-actions";
import { useFilters } from "./home-shell";

const SORT_LABELS: Record<FeedSort, string> = {
  added: "Recently added",
  amountDesc: "Amount: high to low",
  amountAsc: "Amount: low to high",
};

const TYPE_LABELS: Record<FeedType, string> = {
  all: "All",
  expense: "Expenses",
  settlement: "Settlements",
};

function fmtMonth(ym: string): string {
  const [y, m] = ym.split("-");
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(m) - 1];
  return `${name} ${y}`;
}

type ById = Record<number, { username: string }>;

function FeedRow({ slug, item, byId, meId }: { slug: string; item: FeedItem; byId: ById; meId: number }) {
  if (item.kind === "expense") {
    return (
      <li>
        <Link
          href={`/h/${slug}/app/expenses/${item.id}`}
          className="row transition-colors hover:bg-accentsoft/40 active:bg-accentsoft/70"
        >
          <span className="text-2xl" aria-hidden="true">
            {categoryEmoji(item.e.category)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium">{item.e.description}</span>
            <span className="block text-sm text-inkmuted">
              Paid by{" "}
              <span className="font-semibold">
                {byId[item.e.payerMemberId]?.username}
                {item.e.payerMemberId === meId && " (me)"}
              </span>
            </span>
          </span>
          <span className="tnum font-display font-semibold">{fmtSGD(item.e.amountCents)}</span>
        </Link>
      </li>
    );
  }
  return (
    <li>
      <Link
        href={`/h/${slug}/app/settlements/${item.id}`}
        className="row border border-line bg-transparent shadow-none transition-colors hover:bg-accentsoft/40 active:bg-accentsoft/70"
      >
        <span className="text-2xl" aria-hidden="true">
          {SETTLEMENT_EMOJI}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block">
            <span className="font-semibold">{byId[item.s.fromMemberId]?.username}</span> paid{" "}
            <span className="font-semibold">{byId[item.s.toMemberId]?.username}</span>
          </span>
          {item.s.note && <span className="block truncate text-sm text-inkmuted">{item.s.note}</span>}
        </span>
        <span className="tnum font-display font-semibold text-inkmuted">{fmtSGD(item.s.amountCents)}</span>
      </Link>
    </li>
  );
}

export function HomeFeed({
  slug,
  initialItems,
  initialHasMore,
  byId,
  meId,
  months,
  todayYmd,
}: {
  slug: string;
  initialItems: FeedItem[];
  initialHasMore: boolean;
  byId: ById;
  meId: number;
  months: string[];
  // Server-computed SGT day, so "Today"/"Yesterday" hydrate identically.
  todayYmd: string;
}) {
  const { open, setActive } = useFilters();
  const [query, setQuery] = useState<FeedQuery>(DEFAULT_FEED_QUERY);
  const [items, setItems] = useState(initialItems);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  // Bumped on every query change so a slow response for an old query can't
  // overwrite (or append to) the list for the current one.
  const requestId = useRef(0);

  const filtersActive =
    query.type !== "all" || query.memberId !== null || query.category !== null || query.month !== null;
  useEffect(() => setActive(filtersActive), [filtersActive, setActive]);
  const clearFilters = () => changeQuery({ ...DEFAULT_FEED_QUERY, sort: query.sort });

  const changeQuery = (patch: Partial<FeedQuery>) => {
    const next = { ...query, ...patch };
    // Settlements have no category, so a settlements-only view can't have one.
    if (next.type === "settlement") next.category = null;
    setQuery(next);
    setError(null);
    const id = ++requestId.current;
    startTransition(async () => {
      try {
        const { items: first, hasMore: more } = await loadMoreActivity(slug, 0, next);
        if (id !== requestId.current) return;
        setItems(first);
        setHasMore(more);
      } catch {
        if (id === requestId.current) setError("Couldn't update the list. Try again.");
      }
    });
  };

  const loadMore = () => {
    setError(null);
    const id = requestId.current;
    startTransition(async () => {
      try {
        const { items: next, hasMore: more } = await loadMoreActivity(slug, items.length, query);
        if (id !== requestId.current) return;
        // A concurrent insert can shift the page, so skip rows we already show.
        setItems((prev) => {
          const seen = new Set(prev.map((i) => `${i.kind}-${i.id}`));
          return [...prev, ...next.filter((i) => !seen.has(`${i.kind}-${i.id}`))];
        });
        setHasMore(more);
      } catch {
        if (id === requestId.current) setError("Couldn't load more. Try again.");
      }
    });
  };

  // Day headings only make sense in added order; amount sorts get a flat list.
  const groups =
    query.sort === "added" ? groupByAddedDay(items) : [{ day: null as string | null, items }];

  return (
    <section className="mt-6">
      {open && (
        <div className="mb-4 grid grid-cols-2 gap-3">
          <label className="col-span-2 flex flex-col gap-1.5">
            <span className="field-label">Sort by</span>
            <select
              className="w-full"
              value={query.sort}
              onChange={(e) => changeQuery({ sort: e.target.value as FeedSort })}
            >
              {(Object.keys(SORT_LABELS) as FeedSort[]).map((s) => (
                <option key={s} value={s}>
                  {SORT_LABELS[s]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="field-label">Show</span>
            <select
              className="w-full"
              value={query.type}
              onChange={(e) => changeQuery({ type: e.target.value as FeedType })}
            >
              {(Object.keys(TYPE_LABELS) as FeedType[]).map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="field-label">Person</span>
            <select
              className="w-full"
              value={query.memberId ?? ""}
              onChange={(e) => changeQuery({ memberId: e.target.value ? Number(e.target.value) : null })}
            >
              <option value="">Everyone</option>
              {Object.entries(byId).map(([id, m]) => (
                <option key={id} value={id}>
                  {m.username}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="field-label">Category</span>
            <select
              className="w-full disabled:opacity-60"
              value={query.category ?? ""}
              disabled={query.type === "settlement"}
              onChange={(e) => changeQuery({ category: e.target.value || null })}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="field-label">Month</span>
            <select
              className="w-full"
              value={query.month ?? ""}
              onChange={(e) => changeQuery({ month: e.target.value || null })}
            >
              <option value="">All time</option>
              {months.map((ym) => (
                <option key={ym} value={ym}>
                  {fmtMonth(ym)}
                </option>
              ))}
            </select>
          </label>
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="col-span-2 inline-flex min-h-11 items-center justify-center rounded-full font-semibold text-accentdark active:bg-accentsoft/70"
            >
              Clear filters
            </button>
          )}
        </div>
      )}

      {!open && filtersActive && (
        <div className="mb-3 flex items-center justify-between px-1">
          <span className="text-sm font-semibold text-accentdark">Filtered</span>
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex min-h-11 items-center rounded-full px-4 font-semibold text-accentdark active:bg-accentsoft/70"
          >
            Clear
          </button>
        </div>
      )}

      <div className={`space-y-5 transition-opacity ${isPending ? "opacity-60" : ""}`}>
        {items.length === 0 ? (
          <p className="rounded-[22px] border border-dashed border-line p-6 text-center text-sm text-inkmuted">
            {filtersActive ? "Nothing matches these filters." : "No expenses yet. Add the first one to start the ledger."}
          </p>
        ) : (
          groups.map((g) => (
            <div key={g.day ?? "all"}>
              {g.day && <h2 className="mb-2 px-1 text-[15px] font-semibold">{dayLabel(g.day, todayYmd)}</h2>}
              <ul className="space-y-2">
                {g.items.map((item) => (
                  <FeedRow key={`${item.kind}-${item.id}`} slug={slug} item={item} byId={byId} meId={meId} />
                ))}
              </ul>
            </div>
          ))
        )}
      </div>
      {error && <p className="mt-3 text-center text-sm text-danger">{error}</p>}
      {hasMore && (
        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={isPending}
            className="btn-ghost px-5 text-sm disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isPending ? "Loading…" : "Load more"}
          </button>
        </div>
      )}
    </section>
  );
}
