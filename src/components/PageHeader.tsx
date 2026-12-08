import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function PageHeader({
  backHref,
  backLabel = "Back to dashboard",
  title,
  description,
  action,
}: {
  // Omit on tab-root pages: the bottom nav is the way out, not a back link.
  backHref?: string;
  backLabel?: string;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div>
      {backHref && (
        <Link
          href={backHref}
          aria-label={backLabel.replace(/^←\s*/, "")}
          className="mb-2 flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card transition duration-100 active:scale-[0.97]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
      )}
      <div className="flex items-center justify-between">
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        {action}
      </div>
      {description && <p className="mt-1 text-sm text-inkmuted">{description}</p>}
    </div>
  );
}
