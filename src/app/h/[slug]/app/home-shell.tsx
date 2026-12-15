"use client";

import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { Plus, SlidersHorizontal } from "lucide-react";

// `active` is reported up by HomeFeed (which owns the query) so the toggle can
// show that filters are on even while the panel is closed.
type Filters = {
  open: boolean;
  setOpen: (open: boolean) => void;
  active: boolean;
  setActive: (active: boolean) => void;
};

const FiltersContext = createContext<Filters>({ open: false, setOpen: () => {}, active: false, setActive: () => {} });

export const useFilters = () => useContext(FiltersContext);

// Home's top bar: filter toggle on the left, avatar on the right. The toggle
// lives up here but the panel renders inside HomeFeed, hence the context.
export function HomeShell({ avatar, children }: { avatar: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(false);
  return (
    <FiltersContext.Provider value={{ open, setOpen, active, setActive }}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={active ? "Filter and sort, filters on" : "Filter and sort"}
          aria-expanded={open}
          className={`relative flex h-11 w-11 items-center justify-center rounded-full shadow-card transition active:scale-90 ${
            open || active ? "bg-accentsoft text-accentdark" : "bg-surface text-ink"
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
          {active && (
            <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-2 ring-surface" />
          )}
        </button>
        {avatar}
      </div>
      {children}
    </FiltersContext.Provider>
  );
}

// Avatar leads to More, where Log out lives. Shared with loading.tsx, which
// passes a placeholder circle since the member isn't known yet.
export function AvatarLink({ slug, label, children }: { slug: string; label: string; children: React.ReactNode }) {
  return (
    <Link
      href={`/h/${slug}/app/more`}
      className="flex h-11 w-11 items-center justify-center rounded-full transition active:scale-90"
      aria-label={label}
    >
      {children}
    </Link>
  );
}

export function AddExpenseButton({ slug }: { slug: string }) {
  return (
    // 5.5rem clears the floating tab bar plus the home-indicator inset.
    <Link
      href={`/h/${slug}/app/expenses/new`}
      className="material fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-20 inline-flex min-h-11 -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full border border-line/50 bg-surface/80 px-6 font-semibold shadow-[0_8px_32px_rgba(0,0,0,0.12)] backdrop-blur-xl transition active:scale-95"
    >
      <Plus className="h-5 w-5" aria-hidden="true" />
      Add expense
    </Link>
  );
}
