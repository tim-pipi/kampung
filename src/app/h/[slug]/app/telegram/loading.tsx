"use client";

import { useParams } from "next/navigation";
import { PageHeader } from "@/components/PageHeader";
import { Skeleton, SkeletonPage } from "@/components/Skeleton";
import { TelegramHelp } from "./telegram-help";

export default function TelegramLoading() {
  const { slug } = useParams<{ slug: string }>();
  return (
    <SkeletonPage className="mx-auto max-w-xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader backHref={`/h/${slug}/app/more`} backLabel="← Back" title="Telegram" />
      {/* Connected or not is a DB read. */}
      <div className="mt-6 space-y-3 rounded-[22px] bg-surface p-4 shadow-card" aria-hidden="true">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-11 w-36 rounded-full" />
      </div>
      <TelegramHelp />
    </SkeletonPage>
  );
}
