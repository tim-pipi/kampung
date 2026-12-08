import { SheetHeader } from "@/components/SheetHeader";
import { requireMember } from "@/lib/guard";
import { EventForm } from "../event-form";

export const dynamic = "force-dynamic";

export default async function NewEvent({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { date?: string };
}) {
  await requireMember(params.slug);
  const defaultDate =
    searchParams.date && /^\d{4}-\d{2}-\d{2}$/.test(searchParams.date) ? searchParams.date : undefined;
  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <SheetHeader title="New event" href={`/h/${params.slug}/app/events`} />
      <EventForm slug={params.slug} defaultDate={defaultDate} />
    </main>
  );
}
