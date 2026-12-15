import { Suspense } from "react";
import Link from "next/link";
import { requireMember } from "@/lib/guard";
import { PageHeader } from "@/components/PageHeader";
import { buildCalendarData, parseViewMode, type CalendarViewMode } from "./calendar-data";
import { calendarShell } from "./calendar-shell";
import { CalendarView } from "./calendar-view";

export const dynamic = "force-dynamic";

export default async function Events({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { view?: string; date?: string };
}) {
  const { house } = await requireMember(params.slug);

  const view = parseViewMode(searchParams.view);
  const shell = calendarShell(view, searchParams.date);

  return (
    <main className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader
        title="Calendar"
        action={
          <Link href={`/h/${params.slug}/app/events/new`} className="btn-primary text-sm">
            + New event
          </Link>
        }
        description="Reminders for things that happen in the real world — paying the landlord, booking servicing, house dinners. Separate from the ledger's auto-posted recurring bills."
      />
      <div className="mt-4">
        {/* The real (empty) grid shows at once; events fill in when loaded. */}
        <Suspense fallback={<CalendarView slug={params.slug} initialData={shell} />}>
          <CalendarSection slug={params.slug} houseId={house.id} view={view} anchorDate={shell.anchorDate} />
        </Suspense>
      </div>
    </main>
  );
}

async function CalendarSection({
  slug,
  houseId,
  view,
  anchorDate,
}: {
  slug: string;
  houseId: number;
  view: CalendarViewMode;
  anchorDate: string;
}) {
  const data = await buildCalendarData(houseId, view, anchorDate);
  return <CalendarView slug={slug} initialData={data} />;
}
