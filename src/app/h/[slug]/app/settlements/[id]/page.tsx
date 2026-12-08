import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/db";
import { settlements } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { requireMember } from "@/lib/guard";
import { fmtSGD } from "@/lib/constants";
import { fmtDay } from "@/lib/activity";
import { DeleteSettlementButton } from "./delete-button";

export const dynamic = "force-dynamic";

// Settlements are recorded in one tap ("Mark paid"), so this page exists mainly
// to undo a mistaken one. No edit: delete and re-record is simpler and auditable.
export default async function SettlementDetail({ params }: { params: { slug: string; id: string } }) {
  const { house, houseMembers } = await requireMember(params.slug);
  const s = await db().query.settlements.findFirst({
    where: and(eq(settlements.id, Number(params.id)), eq(settlements.houseId, house.id)),
  });
  if (!s) notFound();
  const name = (id: number | null) => houseMembers.find((m) => m.id === id)?.username ?? "?";

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <Link
        href={`/h/${params.slug}/app`}
        className="-mt-3 inline-flex min-h-11 items-center text-sm text-inkmuted hover:underline"
      >
        ← Back
      </Link>
      <h1 className="font-display text-2xl font-bold tracking-tight">Settlement</h1>
      <p className="mt-1 text-xs text-inkmuted">Recorded by {name(s.createdBy)}</p>

      <section className="mt-6 rounded-xl bg-surface p-5 shadow-card">
        <p className="text-sm text-inkmuted">
          {name(s.fromMemberId)} paid {name(s.toMemberId)}
        </p>
        <p className="tnum mt-1 font-display text-3xl font-bold tracking-tight">{fmtSGD(s.amountCents)}</p>
        <p className="mt-2 text-sm text-inkmuted">
          {fmtDay(s.date)}
          {s.note ? ` · ${s.note}` : ""}
        </p>
      </section>

      <p className="mt-6 text-sm text-inkmuted">
        Recorded by mistake? Deleting it puts the balances back as they were.
      </p>
      <div className="mt-3">
        <DeleteSettlementButton slug={params.slug} settlementId={s.id} />
      </div>
    </main>
  );
}
