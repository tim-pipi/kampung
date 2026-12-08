# Kampung redesign: reference-app look, money-first Home

Date: 2026-12-08 · Status: **approved by owner** · Branch: `apple-design-polish`

**Visual source of truth:** the approved mockups in
`docs/superpowers/specs/2026-12-08-mockups/` — `home-layout.html` (option
**B**) and `money-screens.html`. Owner: "make sure it's the same as the
mockup". Match their layout, order, shapes and copy, translated to Kampung's
tokens in both themes. The only intended deviations are the ones this
document states: no "When" field (owner), the Activity tab removed from the
tab bar (owner), the Happy Roofs mark instead of 🏠 above the house name, and
a filter icon in Home's top-left circle.

## Why

The owner finds Home "has too many things at once". Today it stacks your
balance, everyone's balances (receipt card), settle-up suggestions with Mark
paid buttons, upcoming events, and the recent activity feed. The owner opens
Kampung for three things only: **log an expense, check balances, settle up**.

The owner supplied five screenshots of an iOS 26-style expense-splitting app
(`references/photo_1..5_2026-12-08_09-47-38.jpg`) as the target look: rounded
capsule rows, pill-shaped form fields, a segmented control at the top of
forms, expenses grouped by day with an emoji per row, a floating "Add
expense" capsule, add-expense presented like a sheet with a ✕, and a
reimbursements screen of "X owes Y — Mark as paid" cards.

## Goals

1. Home does the three money jobs and nothing else.
2. The whole app adopts the reference's **shapes and structure** (owner:
   "the reference look but not the color").
3. Kampung keeps its own identity (owner: "keep its touches").

## Non-goals

- The reference's colours. Kampung's teal token palette in `globals.css`
  stays, in both light and dark mode.
- The reference's Income type, camera/receipt photo, "Invite to see
  balance / reimburse", group photos tab, currency picker, free emoji picker.
- Any schema change. Any change to money math (`lib/split.ts`,
  `lib/balances.ts`), cron, Telegram behaviour, or the invariants in
  `CLAUDE.md`.
- New dependencies.

## Anti-goals (would be a failure even if it works)

- Losing the accessibility fixes shipped earlier today: 44px tap targets,
  `aria-pressed` (or real radio semantics) on every choice control, ≥4.5:1
  text contrast in both themes, 16px inputs (no iOS focus zoom), reduced
  motion / transparency / increased contrast handling, Dynamic Type via
  `-apple-system-body`.
- A generic clone: if it no longer reads as Kampung (Space Grotesk, receipt
  edge, rattan texture, skyline, Happy Roofs mark), it has gone too far.
- Home that is busy again: anything added to Home must serve one of the three
  jobs.

## Decided by the owner

### Navigation
- **Tab bar: Home · Shopping · Calendar · More** (4 tabs). The **Activity tab
  is removed**; Home becomes the full history.
- The floating capsule tab bar from earlier today stays.

### Home (mockup "B", `.superpowers/brainstorm/.../home-layout.html`)
Top to bottom:
1. Header: house name centred, a 🏠 above it, member avatar in a corner
   linking to More (as today).
2. **Your position card**: "You owe $X / To name(s)", "You're owed $X / From
   …", or "All square", with a 💸 and a chevron. Red amount when owing, teal
   when owed (existing `text-danger` / `text-accentdark`). Tap → **Settle up**.
3. **"See everyone's balances"** row → **Balances** screen.
4. **Expense list grouped by day** (Today, Yesterday, then dates), rounded
   rows: category emoji · title · "Paid by **name**" · amount. Settlements
   appear in the same list as plainer rows (as today) and tap through to the
   existing `settlements/[id]` page.
5. **Floating "+ Add expense" capsule**, centred, just above the tab bar.

Removed from Home: upcoming events (Calendar only), the inline settle-up list,
the receipt card of everyone's balances, the "spent this month" line.

### Full history on Home
- Home's list is the whole history with the existing "Load more" pagination
  (`loadMoreActivity`, `fetchFeed`, `ACTIVITY_PAGE_SIZE`).
- The Activity page's sort and filters (type, person, category, month) move
  behind a 🔍/filter button at the top of Home, in the reference's style.

### One date: when it was entered
Owner: "every expense is dated the moment it's entered … there shouldn't be
other dates." This overrides the "When" field in the mockup and the
reference.
- **No date field** on Add/Edit expense or on Transfer. A new expense's
  `date` column is set server-side to today in SGT (`sgDate()` in
  `app/h/[slug]/app/actions.ts`); `settleUp` and `quickSettle` already do
  this. Editing an expense never changes its `date`. No schema change: the
  `date` column stays and keeps its meaning for the month filter, digest
  and recurring posts (whose date is already the posting day).
- Home groups by the **SGT day the item was added** (`created_at`):
  "Today", "Yesterday", then e.g. "Fri, 5 Dec". Existing backdated rows group
  by when they were added too.
- The **"Expense date" sort is removed** (sorts left: Recently added,
  Amount high→low, Amount low→high; day headings only under Recently added).
  The **"added 19 Sep, 14:32" stamp is removed** (`addedOnOtherDay` /
  `fmtAdded` become dead code — delete them and their tests).
- `CLAUDE.md`'s Activity notes about backdating and the stamp need updating.
- Accepted trade-off: you can no longer backdate. Yesterday's dinner logged
  today sits under Today and counts in this month.

### Add expense (mockup `money-screens.html`, left)
- Presented like a sheet: ✕ top-left, centred title.
- Segmented control **Expense | Transfer**. Transfer records a settlement
  (from, to, amount, optional note; dated today) via the existing `settleUp` action,
  which has no UI today.
- Expense fields: Title (pill) + emoji circle beside it that **picks the
  category**; Amount (S$); **Paid by** (full width, no When — see above); **Split**
  label with an "Equally ⌃⌄" menu on the right holding all 5 methods; a
  grouped list of members with round check marks and each person's live
  share; non-equal methods show an input per ticked person.
- Full-width teal **Add** capsule.

### Settle up (mockup centre)
- ✕ + "Settle up" title. Your own position large ("You owe" + red pill, or
  owed / all square).
- Cards from `simplify()`: "**A** pays **B**", amount, **Mark as paid**
  (existing optimistic `MarkPaidForm` / `quickSettle`). Your own transfers
  first, then an "Others" heading.
- Footnote that the money moves outside the app (PayNow), as today.

### Balances (mockup right)
- Back chevron + "Balances" title. One rounded row per member: colour avatar
  with initial, name ("Me" under yours), signed amount (+ teal / − red).
  Inactive members show while their balance is non-zero (as today).
- A "Settle up" row at the bottom.

### Rest of the app
Shopping, Calendar, More, Members, Recurring, Telegram, and the event /
recurring / member forms take the same language: rounded grouped rows,
pill fields, segmented controls for one-of-many choices, sheet-style
headers (✕ + centred title) on create/edit forms.

### Identity kept
Space Grotesk for headings and amounts, the receipt notched edge, the rattan
texture on `body::before`, the skyline on landing/login, the Happy Roofs mark.

## Builder's calls (made by Claude, owner to check)

- **Body font:** system font (`-apple-system`/`system-ui`) for body text and
  controls, replacing Inter; Space Grotesk stays for display. Drops the Inter
  download.
- **Receipt edge placement:** on the Balances screen's list container (it is
  the balances "receipt" today).
- **Category emojis (fixed map):** Rent 🏠, Utilities 💡, Internet 📶,
  Groceries 🛒, Household 🧴, Food 🍜, Other 📦. Settlement rows 💸.
- **Edit expense** reuses the Add sheet titled "Edit expense", with Delete
  (existing `confirm()`) at the bottom; Transfer toggle hidden when editing.
- **"Sheets" are routes, not modals**: existing `/expenses/new`,
  `/expenses/[id]` etc. stay as pages styled as sheets (✕ = `router.back()`
  with a fallback to Home). Settle up and Balances become new routes
  (`/settle`, `/balances`), each with a `loading.tsx` per the convention.
  No intercepting/parallel routes.
- **Old `/activity` URL** redirects to Home (bookmarks keep working).
- `BottomNav`'s `VISIBLE_PATHS` drops `/activity`; Settle up and Balances are
  drill-downs, so the tab bar hides there like other non-root screens unless
  the builder finds that awkward (then show it, keeping Home active).
- Mobile-first; on `sm+` the same layout is centred at `max-w-xl`.
- **Home header mark:** the Happy Roofs mark (`KampungMark`, larger) sits
  above the house name instead of the mockup's 🏠 — "keep its touches", and
  🏠 is already the Rent emoji.
- **Recurring form split UI:** the new split section (method menu, check
  list, live shares, per-person inputs, category emoji circle) is extracted
  into one shared component used by both `expense-form.tsx` and
  `recurring-form.tsx`. This genuinely reduces code, which `CLAUDE.md`
  allows; the rest of the two forms stays separate. Update that `CLAUDE.md`
  note.
- **Home's top-left circle (the mockup's ⋯ position; the avatar keeps the
  right) is filters only** (sort + type/person/category/month), using a
  filter icon, not 🔍. No free-text search (not requested;
  would touch `FeedQuery` validation).

## Constraints (from `CLAUDE.md`, unchanged)

- Server actions + `requireMember` on every action; houseId scoping.
- Every new route under `/h/[slug]/app` gets a `loading.tsx`; data sections
  stream behind `<Suspense>`.
- Colours only via tokens (`bg-surface`, `text-onaccent`, …), never hex.
- `.tnum` on numbers, `fmtSGD()` for money, integer cents.
- `lib/calendar-grid.ts` must not import `lib/events.ts`.
- `npm run build` passes with no `DATABASE_URL`; `npm run test` passes.

## Left to the builder

- Exact radii, spacing, and shadow values (match the screenshots' feel within
  the token system).
- Component factoring (e.g. a shared `SheetHeader`, `SegmentedControl`,
  grouped `List`/`Row`), as long as `CLAUDE.md` conventions hold.
- Order of work; suggested: tokens/primitives → Home + Settle up + Balances →
  Add/Edit expense → remaining screens → remove Activity tab and redirect.
- Updating `CLAUDE.md` (status, code map, the Activity-tab removal) when done.
