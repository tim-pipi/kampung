import { Suspense } from "react";
import { requireMember } from "@/lib/guard";
import { HomeFeedSkeleton, PositionSkeleton } from "@/components/Skeleton";
import { KampungMark } from "@/components/KampungArt";
import { FeedSection, PositionSection } from "./dashboard-sections";
import { AddExpenseButton, AvatarLink, HomeShell } from "./home-shell";

export const dynamic = "force-dynamic";

// The header renders as soon as the auth guard resolves; each data section
// streams in behind its own <Suspense> boundary (see dashboard-sections.tsx).
export default async function Home({ params }: { params: { slug: string } }) {
  const { house, me, houseMembers } = await requireMember(params.slug);

  return (
    <main className="mx-auto max-w-xl px-4 pb-40 pt-6 sm:px-6">
      <HomeShell
        avatar={
          <AvatarLink slug={params.slug} label={`Signed in as ${me.username}. Account and more`}>
            <span
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white"
              style={{ background: me.color }}
            >
              {me.username.slice(0, 1).toUpperCase()}
            </span>
          </AvatarLink>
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

      <AddExpenseButton slug={params.slug} />
    </main>
  );
}
