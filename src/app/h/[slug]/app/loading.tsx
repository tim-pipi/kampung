import { HomeFeedSkeleton, PositionSkeleton, Skeleton, SkeletonPage } from "@/components/Skeleton";
import { KampungMark } from "@/components/KampungArt";

export default function HomeLoading() {
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-40 pt-6 sm:px-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-11 w-11 rounded-full" />
        <Skeleton className="h-9 w-9 rounded-full" />
      </div>
      <header className="mt-1 flex flex-col items-center">
        <KampungMark className="h-9 w-9" />
        <Skeleton className="mt-2 h-7 w-44" />
      </header>
      <PositionSkeleton />
      <HomeFeedSkeleton />
    </SkeletonPage>
  );
}
