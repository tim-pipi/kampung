"use client";

import { createContext, useContext, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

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
