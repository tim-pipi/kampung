import Link from "next/link";
import { ChevronRight } from "lucide-react";

// One row of a `.group-list`: label + description subline + chevron.
export function NavTile({ href, label, description }: { href: string; label: string; description: string }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 py-3 transition active:opacity-70">
      <span className="min-w-0 flex-1">
        <span className="block font-medium">{label}</span>
        <span className="block text-xs text-inkmuted">{description}</span>
      </span>
      <ChevronRight className="h-5 w-5 shrink-0 text-inkmuted" aria-hidden="true" />
    </Link>
  );
}
