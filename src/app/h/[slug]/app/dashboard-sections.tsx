import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { loadLedger } from "@/lib/ledger-data";
import { fetchFeed } from "@/lib/activity-data";
import { myPosition } from "@/lib/balances";
import { SETTLEMENT_EMOJI, fmtSGD } from "@/lib/constants";
import { ACTIVITY_PAGE_SIZE, DEFAULT_FEED_QUERY, sgDayOf } from "@/lib/activity";
import { HomeFeed } from "./home-feed";

// Async server components Home streams in behind <Suspense> boundaries.
// Callers must already have run requireMember() — these trust the
// houseId/members they're handed and only ever query by that houseId.

type Member = { id: number; username: string };

export async function PositionSection({
  slug,
  houseId,
  meId,
  houseMembers,
}: {
  slug: string;
  houseId: number;
  meId: number;
  houseMembers: Member[];
}) {
  const { net, transfers } = await loadLedger(houseId);
  const pos = myPosition(net, transfers, meId);
  const names = pos.counterparts
    .map((c) => houseMembers.find((m) => m.id === c.memberId)?.username)
    .join(", ");

  return (
    <section className="mt-6 space-y-2">
      <Link
        href={`/h/${slug}/app/settle`}
        className="row py-3.5 transition-colors hover:bg-accentsoft/40 active:bg-accentsoft/70"
      >
        <span className="text-3xl" aria-hidden="true">
          {SETTLEMENT_EMOJI}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[17px] font-semibold">
            {pos.kind === "square" ? (
              "All square"
            ) : (
              <>
                {pos.kind === "owe" ? "You owe " : "You're owed "}
                <span className={`tnum font-display font-bold ${pos.kind === "owe" ? "text-danger" : "text-accentdark"}`}>
                  {fmtSGD(pos.amountCents)}
                </span>
              </>
            )}
          </span>
          {names && (
            <span className="block truncate text-sm text-inkmuted">
              {pos.kind === "owe" ? "To" : "From"} {names} · tap to settle
            </span>
          )}
        </span>
        <ChevronRight className="h-5 w-5 shrink-0 text-inkmuted" aria-hidden="true" />
      </Link>
      <Link
        href={`/h/${slug}/app/balances`}
        className="row min-h-11 justify-center font-semibold text-accentdark transition-colors hover:bg-accentsoft/40 active:bg-accentsoft/70"
      >
        See everyone&apos;s balances
      </Link>
    </section>
  );
}

export async function FeedSection({
  slug,
  houseId,
  meId,
  houseMembers,
}: {
  slug: string;
  houseId: number;
  meId: number;
  houseMembers: Member[];
}) {
  const feed = await fetchFeed(houseId, DEFAULT_FEED_QUERY);
  // Month filter options come from the unfiltered history, newest first.
  const months = Array.from(new Set(feed.map((i) => i.date.slice(0, 7)))).sort().reverse();

  return (
    <HomeFeed
      slug={slug}
      initialItems={feed.slice(0, ACTIVITY_PAGE_SIZE)}
      initialHasMore={feed.length > ACTIVITY_PAGE_SIZE}
      byId={Object.fromEntries(houseMembers.map((m) => [m.id, { username: m.username }]))}
      meId={meId}
      months={months}
      todayYmd={sgDayOf(new Date())}
    />
  );
}
