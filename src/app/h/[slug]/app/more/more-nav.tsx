import { NavTile } from "@/components/NavTile";
import { SubmitButton } from "@/components/SubmitButton";
import { logout } from "../../actions";

// Shared by page.tsx and loading.tsx, so the loading state is the real page.
export function MoreNav({ slug }: { slug: string }) {
  return (
    <nav aria-label="More" className="group-list mt-4">
      {[
        ["recurring", "Recurring bills", "Auto-posted monthly"],
        ["members", "Members", "House roster"],
        ["telegram", "Telegram", "Notifications"],
      ].map(([path, label, description]) => (
        <NavTile key={path} href={`/h/${slug}/app/${path}`} label={label} description={description} />
      ))}
    </nav>
  );
}

export function LogoutForm({ slug }: { slug: string }) {
  return (
    <form action={logout}>
      <input type="hidden" name="slug" value={slug} />
      <SubmitButton className="btn-ghost px-3 py-1.5 text-sm" pendingLabel="Logging out…">
        Log out
      </SubmitButton>
    </form>
  );
}
