import { describe, expect, it } from "vitest";
import {
  DEFAULT_FEED_QUERY,
  applyFeedQuery,
  buildFeed,
  dayLabel,
  fmtDay,
  groupByAddedDay,
  parseFeedQuery,
  sgDayOf,
  type FeedItem,
  type FeedQuery,
} from "./activity";

// Rows only carry the columns the feed logic reads; the cast keeps fixtures short.
function expense(o: {
  id: number;
  date: string;
  createdAt: string;
  amountCents?: number;
  category?: string;
  payer?: number;
}) {
  return {
    id: o.id,
    date: o.date,
    createdAt: new Date(o.createdAt),
    amountCents: o.amountCents ?? 1000,
    category: o.category ?? "Food",
    payerMemberId: o.payer ?? 1,
  } as Parameters<typeof buildFeed>[0][number];
}

function settlement(o: {
  id: number;
  date: string;
  createdAt: string;
  amountCents?: number;
  from?: number;
  to?: number;
}) {
  return {
    id: o.id,
    date: o.date,
    createdAt: new Date(o.createdAt),
    amountCents: o.amountCents ?? 1000,
    fromMemberId: o.from ?? 1,
    toMemberId: o.to ?? 2,
  } as Parameters<typeof buildFeed>[1][number];
}

const q = (over: Partial<FeedQuery> = {}): FeedQuery => ({ ...DEFAULT_FEED_QUERY, ...over });
const keys = (feed: ReturnType<typeof buildFeed>) =>
  feed.map((i) => `${i.kind === "expense" ? "e" : "s"}${i.id}`);

// A backdated expense (date old, added last) is the case "recently added" exists for.
const backdated = expense({ id: 1, date: "2026-01-05", createdAt: "2026-09-19T06:00:00Z", amountCents: 500 });
const recentDate = expense({ id: 2, date: "2026-09-18", createdAt: "2026-09-18T01:00:00Z", amountCents: 9000, category: "Rent", payer: 2 });
const settle = settlement({ id: 1, date: "2026-09-17", createdAt: "2026-09-17T01:00:00Z", amountCents: 2500, from: 3, to: 1 });

describe("DEFAULT_FEED_QUERY", () => {
  it("defaults to recently added with no filters", () => {
    expect(DEFAULT_FEED_QUERY).toEqual({
      sort: "added",
      type: "all",
      memberId: null,
      category: null,
      month: null,
    });
  });
});

describe("buildFeed sorting", () => {
  it("defaults to recently added: created_at desc, not the expense date", () => {
    expect(keys(buildFeed([backdated, recentDate], [settle]))).toEqual(["e1", "e2", "s1"]);
  });

  it("sorts by amount high to low, then low to high", () => {
    expect(keys(buildFeed([backdated, recentDate], [settle], "amountDesc"))).toEqual(["e2", "s1", "e1"]);
    expect(keys(buildFeed([backdated, recentDate], [settle], "amountAsc"))).toEqual(["e1", "s1", "e2"]);
  });

  it("breaks created_at ties by id desc", () => {
    const a = expense({ id: 10, date: "2026-09-01", createdAt: "2026-09-01T00:00:00Z" });
    const b = expense({ id: 11, date: "2026-09-01", createdAt: "2026-09-01T00:00:00Z" });
    expect(keys(buildFeed([a, b], []))).toEqual(["e11", "e10"]);
  });

  it("breaks amount ties by recently added", () => {
    const a = expense({ id: 1, date: "2026-09-01", createdAt: "2026-09-01T00:00:00Z", amountCents: 700 });
    const b = expense({ id: 2, date: "2026-09-01", createdAt: "2026-09-02T00:00:00Z", amountCents: 700 });
    expect(keys(buildFeed([a, b], [], "amountDesc"))).toEqual(["e2", "e1"]);
  });
});

describe("applyFeedQuery filters", () => {
  const all = buildFeed([backdated, recentDate], [settle]);

  it("returns everything for the default query", () => {
    expect(keys(applyFeedQuery(all, q()))).toEqual(["e1", "e2", "s1"]);
  });

  it("filters by type", () => {
    expect(keys(applyFeedQuery(all, q({ type: "expense" })))).toEqual(["e1", "e2"]);
    expect(keys(applyFeedQuery(all, q({ type: "settlement" })))).toEqual(["s1"]);
  });

  it("filters person as payer for expenses and from/to for settlements", () => {
    expect(keys(applyFeedQuery(all, q({ memberId: 1 })))).toEqual(["e1", "s1"]); // payer of e1, receiver in s1
    expect(keys(applyFeedQuery(all, q({ memberId: 3 })))).toEqual(["s1"]); // settlement sender only
    expect(keys(applyFeedQuery(all, q({ memberId: 2 })))).toEqual(["e2"]);
  });

  it("category filter hides settlements", () => {
    expect(keys(applyFeedQuery(all, q({ category: "Rent" })))).toEqual(["e2"]);
  });

  it("filters month by the item's date, for expenses and settlements", () => {
    expect(keys(applyFeedQuery(all, q({ month: "2026-01" })))).toEqual(["e1"]);
    expect(keys(applyFeedQuery(all, q({ month: "2026-09" })))).toEqual(["e2", "s1"]);
  });

  it("combines filters with AND and applies the chosen sort", () => {
    expect(keys(applyFeedQuery(all, q({ month: "2026-09", sort: "amountAsc" })))).toEqual(["s1", "e2"]);
    expect(keys(applyFeedQuery(all, q({ type: "expense", memberId: 3 })))).toEqual([]);
  });
});

describe("parseFeedQuery", () => {
  it("returns the default for missing or non-object input", () => {
    expect(parseFeedQuery(undefined)).toEqual(DEFAULT_FEED_QUERY);
    expect(parseFeedQuery(null)).toEqual(DEFAULT_FEED_QUERY);
    expect(parseFeedQuery("nope")).toEqual(DEFAULT_FEED_QUERY);
  });

  it("falls back to defaults for unknown sort/type values", () => {
    const parsed = parseFeedQuery({ sort: "random", type: "everything" });
    expect(parsed.sort).toBe("added");
    expect(parsed.type).toBe("all");
  });

  it("falls back to added for the removed 'date' sort", () => {
    expect(parseFeedQuery({ sort: "date" }).sort).toBe("added");
  });

  it("accepts valid values", () => {
    expect(
      parseFeedQuery({ sort: "amountDesc", type: "expense", memberId: 4, category: "Rent", month: "2026-09" })
    ).toEqual({ sort: "amountDesc", type: "expense", memberId: 4, category: "Rent", month: "2026-09" });
  });

  it("rejects malformed memberId, category and month", () => {
    const parsed = parseFeedQuery({ memberId: "1; DROP", category: 5, month: "September" });
    expect(parsed.memberId).toBeNull();
    expect(parsed.category).toBeNull();
    expect(parsed.month).toBeNull();
    expect(parseFeedQuery({ memberId: 1.5 }).memberId).toBeNull();
    expect(parseFeedQuery({ memberId: -2 }).memberId).toBeNull();
    expect(parseFeedQuery({ month: "2026-13" }).month).toBeNull();
  });
});

describe("fmtDay", () => {
  const now = new Date("2026-10-15T04:00:00Z");
  it("drops the year for the current SGT year", () => {
    expect(fmtDay("2026-10-04", now)).toBe("4 Oct");
  });
  it("keeps the year for other years", () => {
    expect(fmtDay("2025-12-31", now)).toBe("31 Dec 2025");
  });
  it("uses the SGT year at the UTC/SGT new-year boundary", () => {
    // 31 Dec 17:00 UTC is already 1 Jan 2027 in Singapore.
    expect(fmtDay("2027-01-01", new Date("2026-12-31T17:00:00Z"))).toBe("1 Jan");
  });
});

const feedExpense = (o: { id: number; createdAt: Date }): FeedItem => ({
  kind: "expense",
  date: "2026-12-08",
  id: o.id,
  e: { id: o.id, date: "2026-12-08", createdAt: o.createdAt, amountCents: 1000 } as Extract<FeedItem, { kind: "expense" }>["e"],
});
const feedSettlement = (o: { id: number; createdAt: Date }): FeedItem => ({
  kind: "settlement",
  date: "2026-12-08",
  id: o.id,
  s: { id: o.id, date: "2026-12-08", createdAt: o.createdAt, amountCents: 1000 } as Extract<FeedItem, { kind: "settlement" }>["s"],
});

describe("sgDayOf", () => {
  it("uses SGT, not UTC", () => {
    expect(sgDayOf(new Date("2026-12-07T16:30:00Z"))).toBe("2026-12-08"); // 00:30 SGT
  });
});

describe("dayLabel", () => {
  it("names today and yesterday", () => {
    expect(dayLabel("2026-12-08", "2026-12-08")).toBe("Today");
    expect(dayLabel("2026-12-07", "2026-12-08")).toBe("Yesterday");
    expect(dayLabel("2026-12-01", "2027-01-05")).toBe("Tue, 1 Dec 2026");
  });
  it("uses weekday, day, month otherwise", () => {
    expect(dayLabel("2026-12-05", "2026-12-08")).toBe("Sat, 5 Dec");
  });
  it("handles yesterday across a year boundary", () => {
    expect(dayLabel("2025-12-31", "2026-01-01")).toBe("Yesterday");
  });
});

describe("groupByAddedDay", () => {
  it("groups consecutive items by SGT added day, keeping order", () => {
    const a = feedExpense({ id: 3, createdAt: new Date("2026-12-07T16:30:00Z") }); // 8 Dec SGT
    const b = feedExpense({ id: 2, createdAt: new Date("2026-12-07T15:00:00Z") }); // 7 Dec 23:00 SGT
    const c = feedSettlement({ id: 1, createdAt: new Date("2026-12-07T01:00:00Z") }); // 7 Dec SGT
    expect(groupByAddedDay([a, b, c])).toEqual([
      { day: "2026-12-08", items: [a] },
      { day: "2026-12-07", items: [b, c] },
    ]);
  });
  it("does not repeat a heading when a later page continues the same day", () => {
    const page1 = [feedExpense({ id: 2, createdAt: new Date("2026-12-08T02:00:00Z") })];
    const page2 = [feedExpense({ id: 1, createdAt: new Date("2026-12-08T01:00:00Z") })];
    expect(groupByAddedDay([...page1, ...page2])).toHaveLength(1);
  });
});
