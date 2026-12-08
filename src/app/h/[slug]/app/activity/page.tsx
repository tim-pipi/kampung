import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

// History moved to Home; old bookmarks land there.
export default function Activity({ params }: { params: { slug: string } }) {
  redirect(`/h/${params.slug}/app`);
}
