import { SheetHeader } from "@/components/SheetHeader";
import { requireMember } from "@/lib/guard";
import { ExpenseForm } from "../expense-form";

export const dynamic = "force-dynamic";

export default async function NewExpense({ params }: { params: { slug: string } }) {
  const { me, houseMembers } = await requireMember(params.slug);
  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <SheetHeader title="Add expense" href={`/h/${params.slug}/app`} />
      <ExpenseForm
        slug={params.slug}
        meId={me.id}
        members={houseMembers
          .filter((m) => m.active)
          .map((m) => ({ id: m.id, username: m.username, color: m.color }))}
      />
    </main>
  );
}
