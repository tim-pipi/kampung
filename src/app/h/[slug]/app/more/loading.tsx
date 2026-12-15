"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton, SkeletonPage } from "@/components/Skeleton";
import { LogoutForm, MoreNav } from "./more-nav";

// The real page; only the signed-in name (a DB read) is a placeholder.
export default function MoreLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader title="More" />
      <MoreNav slug={slug} />
      <section className="row mt-4 justify-between">
        <span className="flex items-center gap-2 text-sm">
          <Skeleton className="h-2.5 w-2.5 rounded-full" />
          Signed in as <Skeleton className="h-4 w-16" />
        </span>
        <LogoutForm slug={slug} />
      </section>
    </SkeletonPage>
  );
}
