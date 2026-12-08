import { Suspense } from "react";
import Link from "next/link";
import { requireMember } from "@/lib/guard";
import { loadLedger } from "@/lib/ledger-data";
import { fmtSGD } from "@/lib/constants";
import { SheetHeader } from "@/components/SheetHeader";
import { CardListSkeleton } from "@/components/Skeleton";

export const dynamic = "force-dynamic";

type Member = { id: number; username: string; color: string; active: number };

export default async function BalancesPage({ params }: { params: { slug: string } }) {
  const { house, me, houseMembers } = await requireMember(params.slug);
  const home = `/h/${params.slug}/app`;
  return (
    <main className="mx-auto max-w-xl px-4 pb-8 pt-6 sm:px-6">
      <SheetHeader title="Balances" icon="back" href={home} />
      <Suspense fallback={<CardListSkeleton rows={4} className="mt-6" />}>
        <BalancesBody slug={params.slug} houseId={house.id} meId={me.id} members={houseMembers} />
      </Suspense>
    </main>
  );
}

async function BalancesBody({ slug, houseId, meId, members }: { slug: string; houseId: number; meId: number; members: Member[] }) {
  const { net } = await loadLedger(houseId);
  // Inactive members only matter while they still have a balance.
  const shown = members.filter((m) => m.active === 1 || (net[m.id] ?? 0) !== 0);
  return (
    <>
      <div className="group-list mt-6 rounded-b-none">
        {shown.map((m) => {
          const n = net[m.id] ?? 0;
          return (
            <div key={m.id} className="flex min-h-14 items-center gap-3 py-2">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white"
                style={{ background: m.color }}
              >
                {m.username.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-medium">{m.username}</span>
                  {m.active !== 1 && <span className="rounded-full border border-line px-2 text-xs text-inkmuted">inactive</span>}
                </span>
                {m.id === meId && <span className="block text-sm text-inkmuted">Me</span>}
              </span>
              <span
                className={`tnum font-display font-semibold ${n > 0 ? "text-accentdark" : n < 0 ? "text-danger" : "text-inkmuted"}`}
              >
                {n > 0 ? "+" : n < 0 ? "−" : ""}
                {fmtSGD(Math.abs(n))}
              </span>
            </div>
          );
        })}
      </div>
      {/* Outside .group-list so the notches show the paper beneath. */}
      <div aria-hidden="true" className="receipt-edge h-3 w-full bg-surface" />
      <Link href={`/h/${slug}/app/settle`} className="row mt-3 min-h-11 justify-center font-semibold text-accentdark">
        Settle up
      </Link>
    </>
  );
}
