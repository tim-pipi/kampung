"use client";

import { useState, useTransition } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SegmentedControl } from "@/components/SegmentedControl";
import { addDays, parseDate, fmtDate } from "@/lib/date-strings";
import { getCalendarData } from "./actions";
import type { CalendarData, CalendarViewMode } from "./calendar-data";
import { MonthGrid } from "./month-grid";
import { WeekGrid } from "./week-grid";
import { CompactCalendar } from "./compact-calendar";

const VIEW_OPTIONS: { value: CalendarViewMode; label: string }[] = [
  { value: "month", label: "Month" },
  { value: "week", label: "Week" },
];

function shiftMonth(anchorDate: string, delta: number): string {
  const { y, m } = parseDate(anchorDate);
  let ny = y,
    nm = m + delta;
  if (nm < 1) {
    nm = 12;
    ny--;
  } else if (nm > 12) {
    nm = 1;
    ny++;
  }
  return fmtDate(ny, nm, 1);
}

function monthTitle(anchorDate: string): string {
  const { y, m } = parseDate(anchorDate);
  const dt = new Date(Date.UTC(y, m - 1, 1));
  return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "long", year: "numeric" }).format(dt);
}

function weekTitle(gridDates: string[]): string {
  const label = (s: string) => {
    const { y, m, d } = parseDate(s);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric" }).format(dt);
  };
  return `${label(gridDates[0])} – ${label(gridDates[gridDates.length - 1])}`;
}

export function CalendarView({ slug, initialData }: { slug: string; initialData: CalendarData }) {
  const [data, setData] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  // Direction of the last navigation: 1 = next, -1 = prev, 0 = today/view switch.
  const [dir, setDir] = useState(0);

  function reload(view: CalendarViewMode, anchorDate: string, direction = 0) {
    startTransition(async () => {
      const next = await getCalendarData(slug, view, anchorDate);
      setDir(direction);
      setData(next);
    });
  }

  function goPrev() {
    const anchor = data.view === "week" ? addDays(data.anchorDate, -7) : shiftMonth(data.anchorDate, -1);
    reload(data.view, anchor, -1);
  }
  function goNext() {
    const anchor = data.view === "week" ? addDays(data.anchorDate, 7) : shiftMonth(data.anchorDate, 1);
    reload(data.view, anchor, 1);
  }
  function goToday() {
    const { todayDate: t, gridDates: g } = data;
    reload(data.view, t, t < g[0] ? -1 : t > g[g.length - 1] ? 1 : 0);
  }

  const title = data.view === "month" ? monthTitle(data.anchorDate) : weekTitle(data.gridDates);

  return (
    <div className={isPending ? "opacity-60 transition-opacity" : ""}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={goPrev}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card transition duration-100 active:scale-[0.97]"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={goNext}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card transition duration-100 active:scale-[0.97]"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
          <button type="button" onClick={goToday} className="btn-ghost px-4 text-sm">
            Today
          </button>
          <span className="font-display text-lg font-semibold tracking-tight">{title}</span>
        </div>
        <div className="w-full sm:w-48">
          <SegmentedControl
            label="Calendar view"
            options={VIEW_OPTIONS}
            value={data.view}
            onChange={(v) => reload(v, data.anchorDate)}
          />
        </div>
      </div>

      {/* Keyed so each new period remounts and replays its entry animation. */}
      <div
        key={`${data.view}-${data.anchorDate}`}
        className={`mt-4 motion-reduce:animate-fade-in ${
          dir > 0 ? "motion-safe:animate-slide-from-right" : dir < 0 ? "motion-safe:animate-slide-from-left" : "motion-safe:animate-fade-in"
        }`}
      >
        <div className="sm:hidden">
          <CompactCalendar slug={slug} data={data} />
        </div>
        <div className="hidden sm:block">
          {data.view === "month" ? <MonthGrid slug={slug} data={data} /> : <WeekGrid slug={slug} data={data} />}
        </div>
      </div>
    </div>
  );
}
