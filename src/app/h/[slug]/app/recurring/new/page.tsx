import { SheetHeader } from "@/components/SheetHeader";
import { requireMember } from "@/lib/guard";
import { RecurringForm } from "../recurring-form";

export const dynamic = "force-dynamic";

export default async function NewTemplate({ params }: { params: { slug: string } }) {
  const { me, houseMembers } = await requireMember(params.slug);
  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <SheetHeader title="New recurring bill" href={`/h/${params.slug}/app/recurring`} />
      <RecurringForm
        slug={params.slug}
        meId={me.id}
        members={houseMembers
          .filter((m) => m.active)
          .map((m) => ({ id: m.id, username: m.username, color: m.color }))}
      />
    </main>
  );
}
