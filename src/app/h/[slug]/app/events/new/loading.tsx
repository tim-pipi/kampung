"use client";

import { useParams, useSearchParams } from "next/navigation";
import { SheetHeader } from "@/components/SheetHeader";
import { SkeletonPage } from "@/components/Skeleton";
import { EventForm } from "../event-form";

// The form needs no data, so this is the real thing — disabled, because
// anything typed here would be lost when the page replaces it.
export default function Loading() {
  const { slug } = useParams<{ slug: string }>();
  const date = useSearchParams().get("date");
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <SheetHeader title="New event" href={`/h/${slug}/app/events`} />
      <fieldset disabled className="m-0 min-w-0 border-0 p-0">
        <EventForm slug={slug} defaultDate={date && /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined} />
      </fieldset>
    </SkeletonPage>
  );
}
