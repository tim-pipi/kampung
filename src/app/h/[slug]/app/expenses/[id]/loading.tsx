"use client";

import { useParams } from "next/navigation";
import { FormPageSkeleton } from "@/components/Skeleton";

export default function Loading() {
  const { slug } = useParams<{ slug: string }>();
  return <FormPageSkeleton title="Edit expense" href={`/h/${slug}/app`} fields={6} />;
}
