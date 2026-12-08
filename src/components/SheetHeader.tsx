import Link from "next/link";
import { ChevronLeft, X } from "lucide-react";

export function SheetHeader({ title, href, icon = "close" }: { title: string; href: string; icon?: "close" | "back" }) {
  const Icon = icon === "close" ? X : ChevronLeft;
  return (
    <div className="flex items-center justify-between">
      <Link
        href={href}
        // Replace, so swiping back from the destination can't reopen this sheet.
        replace
        aria-label={icon === "close" ? "Close" : "Back"}
        className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card transition duration-100 active:scale-[0.97]"
      >
        <Icon className="h-5 w-5" aria-hidden="true" />
      </Link>
      <h1 className="text-[17px] font-semibold">{title}</h1>
      <span className="w-11" aria-hidden="true" />
    </div>
  );
}
