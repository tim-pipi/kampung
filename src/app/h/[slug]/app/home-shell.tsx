"use client";

import { createContext, useContext, useState } from "react";
import { SlidersHorizontal } from "lucide-react";

type Filters = { open: boolean; setOpen: (open: boolean) => void };

const FiltersContext = createContext<Filters>({ open: false, setOpen: () => {} });

export const useFilters = () => useContext(FiltersContext);

// Home's top bar: filter toggle on the left, avatar on the right. The toggle
// lives up here but the panel renders inside HomeFeed, hence the context.
export function HomeShell({ avatar, children }: { avatar: React.ReactNode; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <FiltersContext.Provider value={{ open, setOpen }}>
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label="Filter and sort"
          aria-expanded={open}
          className={`flex h-11 w-11 items-center justify-center rounded-full shadow-card transition active:scale-90 ${
            open ? "bg-accentsoft text-accentdark" : "bg-surface text-ink"
          }`}
        >
          <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
        {avatar}
      </div>
      {children}
    </FiltersContext.Provider>
  );
}
