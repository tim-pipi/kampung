# Reference-Style Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle Kampung to the approved reference look (rounded capsule rows, pill fields, segmented controls, sheet-style forms) and rebuild Home around log / check balances / settle, with one date per expense (when it was entered).

**Architecture:** Pure logic (feed grouping, position summary, category emoji) lands first in `src/lib` with vitest tests. Shared UI primitives (`SheetHeader`, `SegmentedControl`, CSS classes) follow, then Home (absorbing the Activity tab), the new `/settle` and `/balances` routes, the Add/Edit expense sheet with a shared `SplitEditor`, and a restyle of the remaining screens. No schema change; money math untouched.

**Tech Stack:** Next.js 14 App Router, React 18 server actions, TypeScript, Tailwind 3 (token colours in `globals.css`), Drizzle, vitest, lucide-react.

**Spec:** `docs/superpowers/specs/2026-12-08-reference-redesign-design.md`. Visual source of truth: `docs/superpowers/specs/2026-12-08-mockups/home-layout.html` (option **B**) and `money-screens.html`. Open both in a browser before any UI task.

## Global Constraints

- Match the mockups' layout, order, shapes and copy; the only deviations are those the spec lists (no "When" field, no Activity tab, Happy Roofs mark instead of 🏠, filter icon in Home's top-left circle).
- Kampung tokens only (`bg-paper`, `bg-surface`, `text-ink`, `text-inkmuted`, `border-line`, `bg-accent`, `text-onaccent`, `text-accentdark`, `text-danger`, `bg-accentsoft`); never hex, never `bg-white`/`text-white` (except text on member-colour avatars). Both light and dark must look right.
- Keep: Space Grotesk (`font-display`) for headings and amounts, receipt edge (`.receipt-edge`), rattan `body::before`, skyline on landing/login, `KampungMark`.
- Body font becomes the system stack: `-apple-system, BlinkMacSystemFont, system-ui, sans-serif`; Inter is removed from `src/app/fonts.css`.
- Accessibility floor from earlier today: tap targets ≥44px (`min-h-11`), `aria-pressed` on every one-of-many button, text ≥4.5:1 in both themes (no opacity-dimmed text), inputs `text-base` (16px), `.material` on translucent chrome, `motion-safe:` for movement.
- Every new route under `/h/[slug]/app` has a `loading.tsx`; pages await `requireMember` first; data behind `<Suspense>`.
- Every server action starts with `requireMember(slug)` and scopes queries by `house.id`.
- Integer cents; `fmtSGD()` for money; `.tnum` on numbers. "Today" = SGT.
- No new dependencies. No schema change. `lib/split.ts`, `computeNet`, `simplify` unchanged.
- `npm run build` must pass with no `DATABASE_URL`; `npm run test` must pass.
- `.env` points at the **production** database and live Telegram bot. Never submit a form or call an action against it; visual checks are read-only browsing, or the owner checks on a preview deploy.
- Layout is mobile-first; on `sm+` every page stays centred at `mx-auto max-w-xl`.
- Commit after each task on branch `apple-design-polish`, message ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Expense entered just after midnight SGT (00:00–08:00, still "yesterday" in UTC)** — must land under "Today" and get today's SGT `date`. Pinned by `groupByAddedDay`/`sgDayOf` tests (Task 1) and `sgDate()` use in Task 6.
2. **Editing an old expense** must not change its `date` or move it to Today. Task 6 Step 5 states the update omits `date`; reviewer checks the `.set({...})`.
3. **A stale client sending `sort: "date"`** (old tab open, old bookmark) — `parseFeedQuery` must fall back to `"added"`, never throw. Test in Task 1.
4. **House with no transfers / everyone square** — Home card reads "All square", `/settle` shows an empty state, not a blank page. Test for `myPosition` square case (Task 2); empty state in Task 5.
5. **Load more across a day boundary** — page 2 starting mid-day must not print a second "Today" heading. Test in Task 1 (`groupByAddedDay` called on the concatenated list, not per page).

---

### Task 1: Feed logic — one date, day groups, drop "Expense date" sort

**Files:**
- Modify: `src/lib/activity.ts`
- Test: `src/lib/activity.test.ts`

**Interfaces:**
- Produces:
  - `FEED_SORTS = ["added", "amountDesc", "amountAsc"] as const` (`"date"` removed).
  - `sgDayOf(d: Date): string` → `"YYYY-MM-DD"` in SGT.
  - `dayLabel(ymd: string, todayYmd: string): string` → `"Today"`, `"Yesterday"`, else `"Fri, 5 Dec"`, with ` 2025` appended when the year differs from `todayYmd`'s.
  - `type FeedDay = { day: string; items: FeedItem[] }`
  - `groupByAddedDay(items: FeedItem[]): FeedDay[]` — consecutive grouping by `sgDayOf(createdAt)`, preserving input order.
- Removes: `fmtAdded`, `addedOnOtherDay` and their tests; the `"date"` comparator.

- [ ] **Step 1: Write the failing tests** (replace the `fmtAdded`/`addedOnOtherDay` describes and the "sorts by expense date" test)

```ts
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

describe("parseFeedQuery", () => {
  it("falls back to added for the removed 'date' sort", () => {
    expect(parseFeedQuery({ sort: "date" }).sort).toBe("added");
  });
});
```

`feedExpense`/`feedSettlement` are small builders at the top of the test file returning `FeedItem`s (reuse/extend whatever fixtures the file already has).

- [ ] **Step 2: Run** `npm run test -- src/lib/activity.test.ts` — Expected: FAIL (`sgDayOf` / `dayLabel` / `groupByAddedDay` not exported).

- [ ] **Step 3: Implement in `src/lib/activity.ts`**
  `sgDayOf` reuses the existing `SGT_YMD` formatter. `dayLabel` compares against `todayYmd` and `addDays(todayYmd, -1)` from `@/lib/date-strings`; the weekday comes from `parseDate` + `Date.UTC` + a fixed `["Sun","Mon",…]` array (no locale formatting, so server and browser hydrate identically — same reason as the old `fmtAdded`). Drop `"date"` from `FEED_SORTS` and `COMPARATORS`; update the `DEFAULT_FEED_QUERY` comment (no more backdating). Delete `fmtAdded`, `addedOnOtherDay`, and `SGT_PARTS`.

- [ ] **Step 4: Keep consumers compiling** (they are deleted in Task 4): remove the `date` entry from `SORT_LABELS` in `activity/activity-feed-list.tsx`, and the two "added …" stamp spans plus the `addedOnOtherDay`/`fmtAdded` import in `src/components/ActivityFeed.tsx`.
- [ ] **Step 5: Run** `npm run test`, `npx tsc --noEmit -p .`, `npm run build` — Expected: all clean.

- [ ] **Step 6: Commit** `feat(feed): group by SGT added day, drop expense-date sort`

---

### Task 2: Money helpers — position summary, category emoji, shared balances loader

**Files:**
- Modify: `src/lib/balances.ts`, `src/lib/constants.ts`
- Create: `src/lib/balances.test.ts`, `src/lib/constants.test.ts`, `src/lib/ledger-data.ts`

**Interfaces:**
- Produces:
  - `type Position = { kind: "owe" | "owed" | "square"; amountCents: number; counterparts: { memberId: number; amountCents: number }[] }`
  - `myPosition(net: Record<number, number>, transfers: Transfer[], meId: number): Position` in `lib/balances.ts`.
  - `CATEGORY_EMOJI: Record<(typeof CATEGORIES)[number], string>` = Rent 🏠, Utilities 💡, Internet 📶, Groceries 🛒, Household 🧴, Food 🍜, Other 📦; `categoryEmoji(c: string): string` (unknown → 📦); `SETTLEMENT_EMOJI = "💸"` — in `lib/constants.ts`.
  - `loadLedger(houseId: number): Promise<{ net: Record<number, number>; transfers: Transfer[] }>` in `lib/ledger-data.ts`, wrapped in React `cache()` (server-only; imports `db`).

- [ ] **Step 1: Write failing tests**

```ts
// balances.test.ts
it("owe: sums my outgoing transfers and lists who I pay", () => {
  const p = myPosition({ 1: -1948, 2: 1948 }, [{ from: 1, to: 2, amountCents: 1948 }], 1);
  expect(p).toEqual({ kind: "owe", amountCents: 1948, counterparts: [{ memberId: 2, amountCents: 1948 }] });
});
it("owed: lists who pays me", () => {
  const p = myPosition({ 1: 500, 2: -300, 3: -200 }, [{ from: 2, to: 1, amountCents: 300 }, { from: 3, to: 1, amountCents: 200 }], 1);
  expect(p.kind).toBe("owed");
  expect(p.amountCents).toBe(500);
  expect(p.counterparts.map((c) => c.memberId)).toEqual([2, 3]);
});
it("square when my net is zero or missing", () => {
  expect(myPosition({}, [], 1)).toEqual({ kind: "square", amountCents: 0, counterparts: [] });
});

// constants.test.ts
it("maps every category to an emoji, unknown to 📦", () => {
  for (const c of CATEGORIES) expect(categoryEmoji(c)).toBe(CATEGORY_EMOJI[c]);
  expect(categoryEmoji("Rent")).toBe("🏠");
  expect(categoryEmoji("Bogus")).toBe("📦");
});
```

- [ ] **Step 2: Run** `npm run test` — Expected: FAIL (not exported).
- [ ] **Step 3: Implement** the three exports above. `amountCents` is `Math.abs(net[meId] ?? 0)`. `loadLedger` moves the three-query `Promise.all` + `computeNet` + `simplify` out of `dashboard-sections.tsx` unchanged (same shares subquery).
- [ ] **Step 4: Run** `npm run test` — Expected: PASS.
- [ ] **Step 5: Commit** `feat: position summary, category emoji, shared ledger loader`

---

### Task 3: UI primitives, fonts and shapes

**Files:**
- Modify: `src/app/globals.css`, `tailwind.config.ts`, `src/app/fonts.css`, `src/components/PageHeader.tsx`, `src/components/Skeleton.tsx` (`FormPageSkeleton`)
- Create: `src/components/SheetHeader.tsx`, `src/components/SegmentedControl.tsx`

**Interfaces:**
- Produces:
  - `SheetHeader({ title, href, icon = "close" }: { title: string; href: string; icon?: "close" | "back" })` — server component: 44px circular `bg-surface shadow-card` link on the left (`X` / `ChevronLeft` from lucide, `aria-label` "Close" / "Back"), title centred (`font-semibold text-[17px]`), an equal-width spacer on the right.
  - `SegmentedControl<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string })` — client; `role="group"` + `aria-label={label}`; track `rounded-full bg-line/60 p-1`; equal-width buttons `min-h-11 rounded-full`; selected `bg-surface shadow-card font-semibold text-ink`, others `text-inkmuted`; `aria-pressed`.
  - CSS component classes in `globals.css`: `.row` (capsule row: `flex items-center gap-3 rounded-[22px] bg-surface px-4 py-3 shadow-card`), `.group-list` (`rounded-[22px] bg-surface shadow-card divide-y divide-line px-4`), `.field-label` (`text-[15px] font-semibold px-1`).
  - `PageHeader`'s back link becomes a 44px circle with `ChevronLeft` (`aria-label={backLabel}`) above the title; titles go `text-3xl`.

- [ ] **Step 1:** In `globals.css`, change the field rule to pills: `input:not([type=checkbox]):not([type=radio]), select` → `rounded-full border border-line bg-surface px-4 py-2.5 text-base font-normal text-ink …focus rings as today`; `textarea` keeps the same but `rounded-2xl`. `.btn` → `rounded-full`, `min-h-11`. Add `.row`, `.group-list`, `.field-label`.
- [ ] **Step 2:** `tailwind.config.ts` `fontFamily.body` → `["-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"]`; delete every `font-family: 'Inter'` block from `src/app/fonts.css` and update its header comment.
- [ ] **Step 3:** Create `SheetHeader.tsx` and `SegmentedControl.tsx` per the interfaces; restyle `PageHeader`; `FormPageSkeleton` renders a `SheetHeader`-shaped placeholder (circle + centred title) and pill-shaped field skeletons (`rounded-full`).
- [ ] **Step 4: Verify** `npx tsc --noEmit -p .`, `npm run test` and `npm run build` pass.
- [ ] **Step 5: Commit** `feat(ui): pill fields, capsule rows, SheetHeader, SegmentedControl, system body font`

---

### Task 4: Home — position card, balances link, day-grouped history, floating Add

**Files:**
- Rewrite: `src/app/h/[slug]/app/page.tsx`, `src/app/h/[slug]/app/loading.tsx`, `src/app/h/[slug]/app/dashboard-sections.tsx`
- Create: `src/app/h/[slug]/app/home-shell.tsx`, `src/app/h/[slug]/app/home-feed.tsx`, `src/app/h/[slug]/app/feed-actions.ts`
- Delete: `src/components/ActivityFeed.tsx`, `src/app/h/[slug]/app/activity/actions.ts` (moved), `activity/activity-feed-list.tsx`, `activity/loading.tsx`
- Modify: `src/components/Skeleton.tsx` (Home skeletons; drop skeletons no longer imported), `src/components/BottomNav.tsx`, `src/app/h/[slug]/app/activity/page.tsx`

**Interfaces:**
- Consumes: `groupByAddedDay`, `dayLabel`, `sgDayOf`, `FEED_SORTS`, `parseFeedQuery`, `ACTIVITY_PAGE_SIZE` (Task 1); `myPosition`, `loadLedger`, `categoryEmoji`, `SETTLEMENT_EMOJI` (Task 2); `.row` (Task 3).
- Produces:
  - `loadMoreActivity(slug, offset, rawQuery?)` — same signature/behaviour, now in `feed-actions.ts`.
  - `HomeShell({ avatar, children }: { avatar: React.ReactNode; children: React.ReactNode })` (client) — renders the top bar: left 44px circle with lucide `SlidersHorizontal` (`aria-label="Filter and sort"`, `aria-expanded`), right `avatar`; provides `FiltersContext` (`{ open: boolean; setOpen }`) via `useFilters()`.
  - `HomeFeed({ slug, initialItems, initialHasMore, byId, months, todayYmd })` (client).
  - `PositionSection({ slug, houseId, meId, houseMembers })` (server, in `dashboard-sections.tsx`).

Layout, top to bottom, exactly as `home-layout.html` option B:
1. `HomeShell` top bar; centred `KampungMark` (`h-9 w-9`) then house name (`font-display text-2xl font-bold`, centred).
2. `PositionSection` (Suspense, skeleton): a `.row` link to `/h/${slug}/app/settle` — 💸 (`text-3xl`), "You owe **$19.48**" / "You're owed **$X**" / "All square" (amount `text-danger` / `text-accentdark`), subline "To zh" / "From a, b" (`text-inkmuted text-sm`), `ChevronRight` at the end. Below it, a `.row` centred link "See everyone's balances" (`text-accentdark font-semibold`) to `/h/${slug}/app/balances`.
3. Feed (Suspense): day headings (`font-semibold text-[15px]`, `dayLabel(day, todayYmd)`) only when sort is `"added"`; under other sorts a flat list. Expense row = `.row` link to the expense: category emoji (`text-2xl`, `aria-hidden`), title (`font-medium`), subline "Paid by **name**" (`text-inkmuted text-sm`, name `font-semibold`), amount right (`tnum font-display font-semibold`). Settlement row = `.row` with `shadow-none border border-line bg-transparent` linking to `settlements/[id]`: 💸, "**A** paid **B**", note subline if any, amount `text-inkmuted`.
4. When `useFilters().open`, a panel above the list: `Sort by` (Recently added / Amount: high to low / Amount: low to high), `Show`, `Person`, `Category`, `Month` selects (same semantics and `changeQuery`/request-id logic as today's `activity-feed-list.tsx`), "Clear filters" (`min-h-11`). Empty state copy as today.
5. "Load more" capsule button as today.
6. Floating Add: `Link` to `expenses/new`, centred, `fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 -translate-x-1/2`, `material rounded-full border border-line/50 bg-surface/80 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.12)] min-h-11 px-6 font-semibold`, text "＋ Add expense" (Plus icon + label). Page bottom padding `pb-40`.

Removed from Home: `UpcomingSection`, `BalancesSection` (receipt), inline settle list, "spent this month".

- [ ] **Step 1:** Move `loadMoreActivity` to `feed-actions.ts` (unchanged body).
- [ ] **Step 2:** Build `home-shell.tsx`, `home-feed.tsx` (port state logic from `activity/activity-feed-list.tsx`; group with `groupByAddedDay(items)` over the whole accumulated list each render).
- [ ] **Step 3:** Rewrite `dashboard-sections.tsx` to export only `PositionSection` and `FeedSection` (server: `fetchFeed(house.id, DEFAULT_FEED_QUERY)`, first page, `months` as today, `todayYmd = sgDayOf(new Date())`); rewrite `page.tsx` and `loading.tsx` to the layout above.
- [ ] **Step 4: Remove the Activity tab.** `BottomNav`: tabs become Home, Shopping, Calendar, More; drop `/activity` from `VISIBLE_PATHS`. `activity/page.tsx` becomes `redirect(`/h/${params.slug}/app`)` (keeps `force-dynamic`) so old bookmarks land on Home. Delete the files listed above and any skeleton exports no longer imported (check with grep).
- [ ] **Step 5: Verify** `npx tsc --noEmit -p .`, `npm run test`, `npm run build` — all clean.
- [ ] **Step 6: Compare** against `home-layout.html` option B (open the mockup next to the code; if the owner has approved read-only browsing, `npm run dev` and view Home at 390px wide in light and dark). Fix any order/shape/copy drift.
- [ ] **Step 7: Commit** `feat(home): money-first Home, history on Home, Activity tab removed`

---

### Task 5: Settle up and Balances screens

**Files:**
- Create: `src/app/h/[slug]/app/settle/page.tsx`, `settle/loading.tsx`, `src/app/h/[slug]/app/balances/page.tsx`, `balances/loading.tsx`
- Modify: `src/app/h/[slug]/app/mark-paid-form.tsx`

**Interfaces:**
- Consumes: `loadLedger`, `myPosition` (Task 2), `SheetHeader` (Task 3), `quickSettle` (existing).
- Produces: routes `/h/[slug]/app/settle`, `/h/[slug]/app/balances`.

`settle/page.tsx` (match `money-screens.html` centre): `SheetHeader title="Settle up" href={Home}`; centred "You owe" / "You're owed" / "All square" with the amount in a pill (`rounded-full px-3 py-0.5 font-display text-2xl font-bold`, `bg-danger text-onaccent` when owing, `bg-accent text-onaccent` when owed); cards (`rounded-[22px] bg-surface shadow-card p-4 text-center`): "**A** pays **B**" (`pays` in `text-inkmuted`), amount `font-display text-2xl font-bold tnum`, full-width `MarkPaidForm`. Transfers involving me first, then a heading "Others" and the rest. Footnote: "Transfer the money outside the app (e.g. PayNow), then mark it paid here." Empty state when no transfers: "All square — nothing to settle." `quickSettle` already revalidates `/h/${slug}/app`; add `revalidatePath(`/h/${slug}/app/settle`)` and `/balances` there.

`MarkPaidForm`: button becomes `btn-primary w-full`, label "Mark as paid" → "Paid ✓" (optimistic, unchanged logic).

`balances/page.tsx` (match `money-screens.html` right): `SheetHeader title="Balances" icon="back" href={Home}`; one `.group-list` container ending in a `.receipt-edge` strip (`h-3 bg-surface`), rows: 32px member-colour avatar with initial (`text-white`), name (`font-medium`) with "Me" subline for me, signed amount (`+` `text-accentdark` / `−` `text-danger` / zero `text-inkmuted`, `tnum font-display font-semibold`). Inactive members shown only when their net ≠ 0, with an "inactive" chip (no opacity dimming). Then a `.row` centred link "Settle up" to `/settle`.

Both `loading.tsx` use `SheetHeader`-shaped skeleton + `CardListSkeleton`. Tab bar stays hidden on both (they are not in `VISIBLE_PATHS`).

- [ ] **Step 1:** Implement the two routes + loading files and restyle `MarkPaidForm`.
- [ ] **Step 2: Verify** `npx tsc --noEmit -p .`, `npm run build` (routes `/h/[slug]/app/settle`, `/balances` listed as ƒ).
- [ ] **Step 3: Compare** against `money-screens.html` (centre, right).
- [ ] **Step 4: Commit** `feat: Settle up and Balances screens`

---

### Task 6: Add/Edit expense sheet, Transfer, shared SplitEditor, no date field

**Files:**
- Create: `src/app/h/[slug]/app/split-editor.tsx`, `src/app/h/[slug]/app/category-picker.tsx`, `src/app/h/[slug]/app/expenses/transfer-form.tsx`
- Rewrite: `src/app/h/[slug]/app/expenses/expense-form.tsx`
- Modify: `expenses/new/page.tsx`, `expenses/[id]/page.tsx`, `recurring/recurring-form.tsx`, `recurring/new/page.tsx`, `recurring/[id]/page.tsx`, `src/app/h/[slug]/app/actions.ts`

**Interfaces:**
- Consumes: `SheetHeader`, `SegmentedControl`, `.group-list`, `.field-label` (Task 3); `categoryEmoji` (Task 2).
- Produces:
  - `SplitEditor({ members, amount, payerId, initial, defaultMethod }: { members: { id: number; username: string; color: string }[]; amount: string; payerId: number; initial?: { method: SplitMethod; participants: number[]; values: Record<number, number> }; defaultMethod: SplitMethod })` — client; owns method/participants/values state; renders the hidden `splitMethod` input, `p_<id>` checkboxes and `v_<id>` inputs with the **same names `parseSplitConfig` reads today**; the live preview via `resolveShares` (logic moved verbatim from `expense-form.tsx`).
  - `CategoryPicker({ defaultValue }: { defaultValue: string })` — client; 44px circle showing `categoryEmoji(value)`, with a native `<select name="category">` stretched invisibly over it (`absolute inset-0 opacity-0`, `aria-label="Category"`) so tapping opens the system picker.
  - `TransferForm({ slug, members, meId })` — client; uses `settleUp` via `useFormState`.

Expense sheet (match `money-screens.html` left): `SheetHeader title="Add expense"` (✕ → Home); `SegmentedControl` Expense | Transfer (`label="Type"`) only when adding; Expense pane: "Title" `.field-label` + pill input `name="description"` placeholder "E.g. NTUC run" with `CategoryPicker` beside it; "Amount" pill with an `S$` prefix inside; "Paid by" full-width select; `SplitEditor`: header row "Split" on the left and the method `<select>` styled as plain text with `ChevronsUpDown` on the right (labels Equally / Exact amounts / Percentages / Shares / Adjust ±, `aria-label="Split method"`), the method hint beneath, then a `.group-list` of members: round 22px check (`bg-accent text-onaccent` ✓ when ticked, `border-2 border-line` when not) wrapping a visually-hidden checkbox, name, per-person input (non-equal methods, `w-24`), live share right (`tnum font-semibold`). Full-width `btn-primary` "Add". Edit mode: title "Edit expense", the "Added by … · last edited by …" line under the header, button "Save changes", Delete (`btn-danger`, existing `confirm()`) below it. No Cancel button (✕ covers it). No date field anywhere.

Transfer pane: "From" (default me) and "To" (placeholder option "Select", `required`) selects, "Amount" pill, optional "Note" pill, full-width "Add". 

Server (`actions.ts`):
- `saveExpense`: stop reading `formData.get("date")`. Insert uses `date: sgDate()`. The update's `.set({...})` **omits `date`**.
- `settleUp`: stop reading `formData.get("date")`; always `sgDate()`; on success `revalidatePath` then `redirect(`/h/${slug}/app`)` (keep the `{ error }` return path; `redirect` must be outside the try/catch, as in `saveExpense`).

Recurring form: replace its split section with `SplitEditor` (`defaultMethod="adjustment"`, preserving today's default) and its category select with `CategoryPicker`; keep its day-of-month, active flag and delete semantics; pages get `SheetHeader` (✕ → `/recurring`). Update `CLAUDE.md`'s "near-duplicates by choice" note in Task 7.

- [ ] **Step 1:** Extract `SplitEditor` from `expense-form.tsx`; build `CategoryPicker`, `TransferForm`.
- [ ] **Step 2:** Rewrite `expense-form.tsx`; update both expense pages to `SheetHeader`.
- [ ] **Step 3:** Switch `recurring-form.tsx` to `SplitEditor` + `CategoryPicker`; update its pages.
- [ ] **Step 4:** Server changes in `actions.ts` as listed.
- [ ] **Step 5: Verify** `npx tsc --noEmit -p .`, `npm run test`, `npm run build`. Reviewer greps: `grep -n "date" src/app/h/[slug]/app/actions.ts` shows no `formData.get("date")`, and the expense update `.set` has no `date`.
- [ ] **Step 6: Compare** against `money-screens.html` (left), minus the When field.
- [ ] **Step 7: Commit** `feat(expense): sheet-style Add/Edit with Transfer, shared SplitEditor, entry date only`

---

### Task 7: Restyle the remaining screens + docs

**Files:**
- Modify: `shopping/shopping-items.tsx`, `shopping/shopping-add-form.tsx`, `shopping/page.tsx`; `events/calendar-view.tsx`, `events/compact-calendar.tsx`, `events/event-form.tsx`, `events/new/page.tsx`, `events/[id]/page.tsx`; `more/page.tsx`, `src/components/NavTile.tsx`; `members/page.tsx`, `members/member-form.tsx`, `members/[memberId]/page.tsx`; `recurring/page.tsx`; `telegram/page.tsx`; `src/app/h/[slug]/login-form.tsx`; `CLAUDE.md`

Rules (no new behaviour):
- Lists of tappable items → `.row` capsules (Shopping items, recurring templates, members, compact-calendar day events). Bought shopping items: `.row` with `shadow-none border border-line bg-transparent` + line-through (no opacity).
- More: the three tiles become one `.group-list` with rows (label + description subline + `ChevronRight`), then the "Signed in as" row.
- One-of-many chips → `SegmentedControl`: calendar Month/Week, event-form Repeats (4 options). Login name buttons stay pill chips (variable count), restyled `rounded-full`.
- Create/edit pages (event, member) use `SheetHeader` (✕ → their list); `PageHeader` back links already restyled in Task 3.
- Calendar prev/next/today buttons → 44px circles (`ChevronLeft`/`ChevronRight`) and a "Today" pill.
- `CLAUDE.md`: Status (redesign entry: Home = money only; Activity tab removed, history on Home; one date per expense = SGT entry day, no backdating; Settle up / Balances routes); Code map (`home-shell`, `home-feed`, `feed-actions`, `settle/`, `balances/`, `split-editor`, `category-picker`, `transfer-form`, `SheetHeader`, `SegmentedControl`, `lib/ledger-data.ts`); remove the Activity-page and "added … stamp" descriptions; Stack note: body font is the system stack (Inter removed); Conventions: the expense/recurring forms now share `SplitEditor`.

- [ ] **Step 1:** Apply the rules screen by screen.
- [ ] **Step 2:** Update `CLAUDE.md`.
- [ ] **Step 3: Verify** `npx tsc --noEmit -p .`, `npm run test`, `npm run build`; `grep -rn "bg-white\|text-white\|#[0-9a-fA-F]\{6\}" src/app src/components` shows only member-avatar `text-white` and existing `KampungArt`/meta uses.
- [ ] **Step 4: Commit** `feat(ui): restyle Shopping, Calendar, More, Members, Recurring, Telegram, login`
