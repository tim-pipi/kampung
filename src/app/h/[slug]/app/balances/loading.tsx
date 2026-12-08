import { CardListSkeleton, Skeleton, SkeletonPage } from "@/components/Skeleton";

export default function BalancesLoading() {
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-8 pt-6 sm:px-6">
      <Skeleton className="h-11 w-full rounded-full" />
      <CardListSkeleton rows={3} className="mt-6" />
    </SkeletonPage>
  );
}
