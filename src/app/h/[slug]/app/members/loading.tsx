"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton, SkeletonPage } from "@/components/Skeleton";

export default function MembersLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader backHref={`/h/${slug}/app/more`} backLabel="← Back" title="Members" />
      <ul className="mt-6 space-y-2" aria-hidden="true">
        {Array.from({ length: 4 }, (_, i) => (
          <li key={i} className="row justify-between">
            <div className="flex items-center gap-3">
              <Skeleton className="h-9 w-9 rounded-full" />
              <div className="space-y-1.5">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-3 w-16" />
              </div>
            </div>
            <Skeleton className="h-11 w-14 rounded-full" />
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-inkmuted">
        Deactivated members are hidden from new expenses but their history and balances remain.
      </p>
    </SkeletonPage>
  );
}
