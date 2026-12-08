import { addDays, parseDate } from "@/lib/date-strings";
import type { expenses, settlements } from "@/db/schema";

// Shared by activity/page.tsx's initial server render and the loadMoreActivity
// action's subsequent "Load more" fetches, so both slice the merged feed in
// the same increments.
export const ACTIVITY_PAGE_SIZE = 20;

type ExpenseRow = typeof expenses.$inferSelect;
type SettlementRow = typeof settlements.$inferSelect;

export type FeedItem =
  | { kind: "expense"; date: string; id: number; e: ExpenseRow }
  | { kind: "settlement"; date: string; id: number; s: SettlementRow };

export const FEED_SORTS = ["added", "amountDesc", "amountAsc"] as const;
export type FeedSort = (typeof FEED_SORTS)[number];

export const FEED_TYPES = ["all", "expense", "settlement"] as const;
export type FeedType = (typeof FEED_TYPES)[number];

export type FeedQuery = {
  sort: FeedSort;
  type: FeedType;
  // Expenses match on payer, settlements on from/to.
  memberId: number | null;
  // Expenses only — a category filter hides settlements.
  category: string | null;
  // "YYYY-MM", matched against the item's own date.
  month: string | null;
};

// "Recently added" (created_at) is the default; every item has one date, the
// day it was entered.
export const DEFAULT_FEED_QUERY: FeedQuery = {
  sort: "added",
  type: "all",
  memberId: null,
  category: null,
  month: null,
};

const amountOf = (i: FeedItem) => (i.kind === "expense" ? i.e.amountCents : i.s.amountCents);
const addedAt = (i: FeedItem) => (i.kind === "expense" ? i.e.createdAt : i.s.createdAt).getTime();

const byAdded = (a: FeedItem, b: FeedItem) => addedAt(b) - addedAt(a) || b.id - a.id;

const COMPARATORS: Record<FeedSort, (a: FeedItem, b: FeedItem) => number> = {
  added: byAdded,
  amountDesc: (a, b) => amountOf(b) - amountOf(a) || byAdded(a, b),
  amountAsc: (a, b) => amountOf(a) - amountOf(b) || byAdded(a, b),
};

// Merges expenses + settlements into one feed. Shared by the dashboard (which
// only shows the most recent slice) and the full /activity page, so the
// merge/sort order never drifts between the two.
export function buildFeed(
  exp: ExpenseRow[],
  setl: SettlementRow[],
  sort: FeedSort = DEFAULT_FEED_QUERY.sort
): FeedItem[] {
  return [
    ...exp.map((e) => ({ kind: "expense" as const, date: e.date, id: e.id, e })),
    ...setl.map((s) => ({ kind: "settlement" as const, date: s.date, id: s.id, s })),
  ].sort(COMPARATORS[sort]);
}

// Filters (AND) and re-sorts an already-merged feed.
export function applyFeedQuery(items: FeedItem[], query: FeedQuery): FeedItem[] {
  return items
    .filter((i) => {
      if (query.type !== "all" && i.kind !== query.type) return false;
      if (query.month && !i.date.startsWith(query.month)) return false;
      if (query.category && (i.kind !== "expense" || i.e.category !== query.category)) return false;
      if (query.memberId !== null) {
        const involved =
          i.kind === "expense"
            ? i.e.payerMemberId === query.memberId
            : i.s.fromMemberId === query.memberId || i.s.toMemberId === query.memberId;
        if (!involved) return false;
      }
      return true;
    })
    .sort(COMPARATORS[query.sort]);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const SGT_YEAR = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Singapore", year: "numeric" });
const SGT_YMD = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Singapore",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

// "YYYY-MM-DD" of an instant in Singapore time (Invariant 8).
export const sgDayOf = (d: Date): string => {
  const p = Object.fromEntries(SGT_YMD.formatToParts(d).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
};

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// "Today" / "Yesterday" / "Fri, 5 Dec" (+ year when not todayYmd's). Hand-built,
// not toLocaleString, so server and browser hydrate identically.
export function dayLabel(ymd: string, todayYmd: string): string {
  if (ymd === todayYmd) return "Today";
  if (ymd === addDays(todayYmd, -1)) return "Yesterday";
  const { y, m, d } = parseDate(ymd);
  const wd = WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  const base = `${wd}, ${d} ${MONTHS[m - 1]}`;
  return y === parseDate(todayYmd).y ? base : `${base} ${y}`;
}

export type FeedDay = { day: string; items: FeedItem[] };

// Consecutive grouping by SGT added day, preserving input order.
export function groupByAddedDay(items: FeedItem[]): FeedDay[] {
  const days: FeedDay[] = [];
  for (const i of items) {
    const day = sgDayOf(i.kind === "expense" ? i.e.createdAt : i.s.createdAt);
    const last = days[days.length - 1];
    if (last?.day === day) last.items.push(i);
    else days.push({ day, items: [i] });
  }
  return days;
}

// "14 Oct" for a stored YYYY-MM-DD date; the year is added only when it isn't
// the current SGT year, so last year's rows stay unambiguous.
export function fmtDay(ymd: string, now: Date = new Date()): string {
  const [y, m, d] = ymd.split("-");
  const base = `${Number(d)} ${MONTHS[Number(m) - 1]}`;
  return y === SGT_YEAR.format(now) ? base : `${base} ${y}`;
}

// Server actions receive arbitrary client input; coerce it to a valid query
// rather than trusting it. Bad fields fall back to the default, never throw.
export function parseFeedQuery(raw: unknown): FeedQuery {
  if (typeof raw !== "object" || raw === null) return { ...DEFAULT_FEED_QUERY };
  const r = raw as Record<string, unknown>;
  return {
    sort: FEED_SORTS.find((s) => s === r.sort) ?? DEFAULT_FEED_QUERY.sort,
    type: FEED_TYPES.find((t) => t === r.type) ?? DEFAULT_FEED_QUERY.type,
    memberId:
      typeof r.memberId === "number" && Number.isInteger(r.memberId) && r.memberId > 0
        ? r.memberId
        : null,
    category: typeof r.category === "string" && r.category !== "" ? r.category : null,
    month: typeof r.month === "string" && /^\d{4}-(0[1-9]|1[0-2])$/.test(r.month) ? r.month : null,
  };
}
