"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { SkeletonPage } from "@/components/Skeleton";
import { CalendarLoadingView } from "./calendar-view";

export default function CalendarLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader
        title="Calendar"
        action={
          <Link href={`/h/${slug}/app/events/new`} className="btn-primary text-sm">
            + New event
          </Link>
        }
        description="Reminders for things that happen in the real world — paying the landlord, booking servicing, house dinners. Separate from the ledger's auto-posted recurring bills."
      />
      <div className="mt-4">
        <CalendarLoadingView />
      </div>
    </SkeletonPage>
  );
}
