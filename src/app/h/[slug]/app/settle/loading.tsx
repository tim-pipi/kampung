"use client";

import { useParams } from "next/navigation";
import { SheetHeader } from "@/components/SheetHeader";
import { CardListSkeleton, SkeletonPage } from "@/components/Skeleton";

export default function SettleLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-8 pt-6 sm:px-6">
      <SheetHeader title="Settle up" href={`/h/${slug}/app`} />
      <CardListSkeleton rows={3} className="mt-6" />
    </SkeletonPage>
  );
}
