"use client";

import { useParams } from "next/navigation";
import { HomeFeedSkeleton, PositionSkeleton, Skeleton, SkeletonPage } from "@/components/Skeleton";
import { KampungMark } from "@/components/KampungArt";
import { AddExpenseButton, AvatarLink, HomeShell } from "./home-shell";

// The real page frame; placeholders only where data comes from the DB
// (your avatar, the house name, your position, the history).
export default function HomeLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-40 pt-6 sm:px-6">
      <HomeShell
        avatar={
          <AvatarLink slug={slug} label="Account and more">
            <Skeleton className="h-9 w-9 rounded-full" />
          </AvatarLink>
        }
      >
        <header className="mt-1 flex flex-col items-center">
          <KampungMark className="h-9 w-9" />
          <Skeleton className="mt-2 h-7 w-44" />
        </header>
        <PositionSkeleton />
        <HomeFeedSkeleton />
      </HomeShell>
      <AddExpenseButton slug={slug} />
    </SkeletonPage>
  );
}
