import { Suspense } from "react";
import { requireMember } from "@/lib/guard";
import { loadLedger } from "@/lib/ledger-data";
import { myPosition } from "@/lib/balances";
import { fmtSGD } from "@/lib/constants";
import { SheetHeader } from "@/components/SheetHeader";
import { CardListSkeleton } from "@/components/Skeleton";
import { MarkPaidForm } from "../mark-paid-form";

export const dynamic = "force-dynamic";

export default async function SettlePage({ params }: { params: { slug: string } }) {
  const { house, me, houseMembers } = await requireMember(params.slug);
  return (
    <main className="mx-auto max-w-xl px-4 pb-8 pt-6 sm:px-6">
      <SheetHeader title="Settle up" href={`/h/${params.slug}/app`} />
      <Suspense fallback={<CardListSkeleton rows={3} className="mt-6" />}>
        <SettleBody slug={params.slug} houseId={house.id} meId={me.id} names={Object.fromEntries(houseMembers.map((m) => [m.id, m.username]))} />
      </Suspense>
    </main>
  );
}

async function SettleBody({ slug, houseId, meId, names }: { slug: string; houseId: number; meId: number; names: Record<number, string> }) {
  const { net, transfers } = await loadLedger(houseId);
  const pos = myPosition(net, transfers, meId);
  const mine = transfers.filter((t) => t.from === meId || t.to === meId);
  const others = transfers.filter((t) => t.from !== meId && t.to !== meId);
  const name = (id: number) => (id === meId ? `${names[id]} (me)` : names[id] ?? "?");

  const card = (t: (typeof transfers)[number]) => (
    <li key={`${t.from}-${t.to}`} className="space-y-3 rounded-[22px] bg-surface p-4 text-center shadow-card">
      <p>
        <b>{name(t.from)}</b> <span className="text-inkmuted">pays</span> <b>{name(t.to)}</b>
      </p>
      <p className="font-display text-2xl font-bold tnum">{fmtSGD(t.amountCents)}</p>
      <MarkPaidForm slug={slug} from={t.from} to={t.to} amountCents={t.amountCents} />
    </li>
  );

  if (transfers.length === 0)
    return <p className="mt-10 text-center text-inkmuted">All square — nothing to settle.</p>;

  return (
    <>
      <div className="mt-6 text-center">
        <p>{pos.kind === "owe" ? "You owe" : pos.kind === "owed" ? "You're owed" : "All square"}</p>
        {pos.kind !== "square" && (
          <span
            className={`mt-1 inline-block rounded-full px-3 py-0.5 font-display text-2xl font-bold tnum text-onaccent ${
              pos.kind === "owe" ? "bg-danger" : "bg-accent"
            }`}
          >
            {fmtSGD(pos.amountCents)}
          </span>
        )}
      </div>
      {mine.length > 0 && <ul className="mt-4 space-y-2">{mine.map(card)}</ul>}
      {others.length > 0 && (
        <>
          <h2 className="mx-1 mt-5 font-bold">Others</h2>
          <ul className="mt-2 space-y-2">{others.map(card)}</ul>
        </>
      )}
      <p className="mt-5 text-center text-sm text-inkmuted">
        Transfer the money outside the app (e.g. PayNow), then mark it paid here.
      </p>
    </>
  );
}
