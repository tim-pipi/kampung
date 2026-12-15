import { requireMember } from "@/lib/guard";
import { PageHeader } from "@/components/PageHeader";
import { LogoutForm, MoreNav } from "./more-nav";

export const dynamic = "force-dynamic";

export default async function More({ params }: { params: { slug: string } }) {
  const { me } = await requireMember(params.slug);

  return (
    <main className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6">
      <PageHeader title="More" />
      <MoreNav slug={params.slug} />

      <section className="row mt-4 justify-between">
        <span className="flex items-center gap-2 text-sm">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: me.color }} />
          Signed in as <strong>{me.username}</strong>
        </span>
        <LogoutForm slug={params.slug} />
      </section>
    </main>
  );
}
