"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { ShoppingListSkeleton, SkeletonPage } from "@/components/Skeleton";
import { ShoppingAddForm } from "./shopping-add-form";

export default function ShoppingLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader
        title="Shopping list"
        description="Add what the house needs. Tick an item off once it's bought — bought items stay visible below so nobody double-buys."
      />
      <ShoppingAddForm slug={slug} disabled />
      <ShoppingListSkeleton />
    </SkeletonPage>
  );
}
