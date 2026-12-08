import { Suspense } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { requireMember } from "@/lib/guard";
import { HomeFeedSkeleton, PositionSkeleton } from "@/components/Skeleton";
import { KampungMark } from "@/components/KampungArt";
import { FeedSection, PositionSection } from "./dashboard-sections";
import { HomeShell } from "./home-shell";

export const dynamic = "force-dynamic";

// The header renders as soon as the auth guard resolves; each data section
// streams in behind its own <Suspense> boundary (see dashboard-sections.tsx).
export default async function Home({ params }: { params: { slug: string } }) {
  const { house, me, houseMembers } = await requireMember(params.slug);

  return (
    <main className="mx-auto max-w-xl px-4 pb-40 pt-6 sm:px-6">
      <HomeShell
        avatar={
          // Avatar leads to More, where Log out lives.
          <Link
            href={`/h/${params.slug}/app/more`}
            className="flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90"
            aria-label={`Signed in as ${me.username}. Account and more`}
          >
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ background: me.color }}
            >
              {me.username.slice(0, 1).toUpperCase()}
            </span>
          </Link>
        }
      >
        <header className="mt-1 flex flex-col items-center text-center">
          <KampungMark className="h-9 w-9" />
          <h1 className="mt-1 font-display text-2xl font-bold tracking-tight">{house.name}</h1>
        </header>

        <Suspense fallback={<PositionSkeleton />}>
          <PositionSection slug={params.slug} houseId={house.id} meId={me.id} houseMembers={houseMembers} />
        </Suspense>

        <Suspense fallback={<HomeFeedSkeleton />}>
          <FeedSection slug={params.slug} houseId={house.id} meId={me.id} houseMembers={houseMembers} />
        </Suspense>
      </HomeShell>

      {/* 5.5rem clears the floating tab bar plus the home-indicator inset. */}
      <Link
        href={`/h/${params.slug}/app/expenses/new`}
        className="material fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-20 inline-flex min-h-11 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line/50 bg-surface/80 px-6 font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl transition active:scale-95"
      >
        <Plus className="h-5 w-5" aria-hidden="true" />
        Add expense
      </Link>
    </main>
  );
}
