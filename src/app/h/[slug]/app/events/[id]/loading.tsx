"use client";

import { useParams, useSearchParams } from "next/navigation";
import { FormPageSkeleton } from "@/components/Skeleton";

export default function Loading() {
  const { slug } = useParams<{ slug: string }>();
  // Same back target as the page: List view if we came from it.
  const fromList = useSearchParams().get("from") === "list";
  return <FormPageSkeleton title="Edit event" href={`/h/${slug}/app/events${fromList ? "?view=list" : ""}`} fields={5} />;
}
