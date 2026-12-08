"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, ShoppingCart, CalendarDays, Receipt, MoreHorizontal, type LucideIcon } from "lucide-react";

// Exact-path allowlist, not regex on dynamic segments — deliberately explicit
// so a future new route doesn't accidentally show/hide the bar by matching a
// pattern nobody intended. Paths are relative to `/h/<slug>/app`.
const VISIBLE_PATHS = new Set(["", "/activity", "/shopping", "/events", "/recurring", "/members", "/telegram", "/more"]);

const MORE_PATHS = new Set(["/more", "/recurring", "/members", "/telegram"]);

type Tab = {
  key: string;
  label: string;
  relHref: string;
  icon: LucideIcon;
  isActive: (rel: string) => boolean;
};

const TABS: Tab[] = [
  { key: "home", label: "Home", relHref: "", icon: Home, isActive: (r) => r === "" },
  { key: "shopping", label: "Shopping", relHref: "/shopping", icon: ShoppingCart, isActive: (r) => r === "/shopping" },
  { key: "calendar", label: "Calendar", relHref: "/events", icon: CalendarDays, isActive: (r) => r === "/events" },
  { key: "activity", label: "Activity", relHref: "/activity", icon: Receipt, isActive: (r) => r === "/activity" },
  { key: "more", label: "More", relHref: "/more", icon: MoreHorizontal, isActive: (r) => MORE_PATHS.has(r) },
];

export function BottomNav({ slug }: { slug: string }) {
  const pathname = usePathname();
  const base = `/h/${slug}/app`;
  const rel = pathname === base ? "" : pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : null;

  if (rel === null || !VISIBLE_PATHS.has(rel)) return null;

  return (
    // Floating capsule (iOS 26 style): inset from the screen edges, glass only on this functional layer.
    <nav
      aria-label="Main"
      className="material fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-md rounded-full border border-line/50 bg-surface/70 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-2xl backdrop-saturate-150"
    >
      <div className="flex h-[52px] items-stretch">
        {TABS.map((tab) => {
          const active = tab.isActive(rel);
          const Icon = tab.icon;
          return (
            <Link
              key={tab.key}
              href={`${base}${tab.relHref}`}
              aria-current={active ? "page" : undefined}
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-medium transition active:scale-95 ${
                active ? "bg-accent/10 text-accentdark" : "text-inkmuted hover:text-ink"
              }`}
            >
              <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
