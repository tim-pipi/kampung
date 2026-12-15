"use client";

import { useParams } from "next/navigation";
import { FormPageSkeleton } from "@/components/Skeleton";

export default function Loading() {
  const { slug } = useParams<{ slug: string }>();
  return <FormPageSkeleton title="Settlement" href={`/h/${slug}/app`} icon="back" fields={2} />;
}
