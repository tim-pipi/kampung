import { getMonthGridDates, getWeekDates } from "@/lib/calendar-grid";
import { sgDayOf } from "@/lib/activity";
import type { CalendarData } from "./calendar-data";

export type CalendarViewMode = "month" | "week" | "list";

// Untrusted view strings (URL, client action args) collapse to "month".
export function parseViewMode(v: unknown): CalendarViewMode {
  return v === "week" || v === "list" ? v : "month";
}

// The calendar with no events yet: dates only, no DB. Lets the grid render
// immediately while events stream in. Client-safe (no db imports), so both the
// server page and loading.tsx's client view can build it. A missing or
// malformed anchorDate (it comes from the URL) means today.
export function calendarShell(view: CalendarViewMode, anchorDate?: string | null): CalendarData {
  const todayDate = sgDayOf(new Date());
  const anchor = anchorDate && /^\d{4}-\d{2}-\d{2}$/.test(anchorDate) ? anchorDate : todayDate;
  const [ay, am] = anchor.split("-").map(Number);
  // List view still gets the anchor's month grid, so switching back to
  // Month/Week from List never sees an empty grid.
  const gridDates = view === "week" ? getWeekDates(anchor) : getMonthGridDates(ay, am);
  return {
    view,
    anchorDate: anchor,
    gridDates,
    todayDate,
    occurrencesByDate: Object.fromEntries(gridDates.map((d) => [d, []])),
    eventList: [],
    loading: true,
  };
}
