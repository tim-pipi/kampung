import { SheetHeader } from "@/components/SheetHeader";
import { notFound } from "next/navigation";
import { requireMember } from "@/lib/guard";
import { MemberForm } from "../member-form";

export const dynamic = "force-dynamic";

export default async function EditMember({
  params,
}: {
  params: { slug: string; memberId: string };
}) {
  const { me, houseMembers } = await requireMember(params.slug);
  const target = houseMembers.find((m) => m.id === Number(params.memberId));
  if (!target) notFound();

  return (
    <main className="mx-auto max-w-xl px-4 py-6 sm:px-6">
      <SheetHeader title="Edit member" href={`/h/${params.slug}/app/members`} />
      {target.id === me.id && (
        <p className="mt-1 text-xs text-inkmuted">Editing your own profile.</p>
      )}
      <MemberForm slug={params.slug} member={target} />
    </main>
  );
}
