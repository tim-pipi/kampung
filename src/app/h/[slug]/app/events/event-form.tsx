"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/SubmitButton";
import { SegmentedControl } from "@/components/SegmentedControl";
import { saveEvent, deleteEvent, type FormState } from "./actions";
import type { Recurrence } from "@/lib/events";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/event-categories";

const FREQ_OPTIONS: { value: Recurrence["freq"]; label: string }[] = [
  { value: "none", label: "Once" },
  { value: "monthly", label: "Monthly" },
  { value: "months", label: "Every N months" },
  { value: "yearly", label: "Yearly" },
];

export function EventForm({
  slug,
  initial,
  defaultDate,
  returnToList = false,
}: {
  slug: string;
  initial?: {
    eventId: number;
    title: string;
    note: string;
    category: EventCategory;
    nextDate: string;
    startTime: string | null;
    endTime: string | null;
    remindDaysBefore: number;
    active: boolean;
    recurrence: Recurrence;
  };
  defaultDate?: string;
  // Opened from the List view: save/delete redirect back to it (see saveEvent).
  returnToList?: boolean;
}) {
  const [state, formAction] = useFormState<FormState, FormData>(saveEvent, undefined);
  const [freq, setFreq] = useState<Recurrence["freq"]>(initial?.recurrence.freq ?? "none");
  const [category, setCategory] = useState<EventCategory>(initial?.category ?? "Other");
  const [nextDate, setNextDate] = useState(initial?.nextDate ?? defaultDate ?? "");
  const [monthlyDay, setMonthlyDay] = useState(
    initial?.recurrence.freq === "monthly" ? initial.recurrence.day : 1
  );
  const [monthsInterval, setMonthsInterval] = useState(
    initial?.recurrence.freq === "months" ? initial.recurrence.interval : 4
  );
  const [allDay, setAllDay] = useState(!initial?.startTime);

  const dayOfMonth = (dateStr: string): number | null => {
    const match = /^\d{4}-(\d{2})-(\d{2})$/.exec(dateStr);
    return match ? Number(match[2]) : null;
  };

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-2">
      <input type="hidden" name="slug" value={slug} />
      {initial && <input type="hidden" name="eventId" value={initial.eventId} />}
      {returnToList && <input type="hidden" name="returnTo" value="list" />}
      <input type="hidden" name="category" value={category} />
      <input type="hidden" name="freq" value={freq} />
      {freq === "monthly" && <input type="hidden" name="monthlyDay" value={monthlyDay} />}
      {freq === "months" && <input type="hidden" name="monthsInterval" value={monthsInterval} />}

      <label className="field-label flex flex-col gap-2">
        Title
        <input
          name="title"
          defaultValue={initial?.title}
          placeholder="e.g. Pay landlord"
          required
          maxLength={120}
        />
      </label>

      <label className="field-label flex flex-col gap-2">
        Note
        <input
          name="note"
          defaultValue={initial?.note}
          placeholder="optional, e.g. rent S$3,200"
          maxLength={200}
        />
      </label>

      <fieldset>
        <legend className="text-sm font-medium">Category</legend>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {EVENT_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
              className={`h-11 rounded-full border px-4 text-sm font-medium transition active:scale-95 ${
                category === c
                  ? "border-accent bg-accentsoft text-accentdark"
                  : "border-line bg-surface hover:border-accent"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-3">
        <label className="field-label flex flex-col gap-2">
          Date
          <input
            name="nextDate"
            type="date"
            defaultValue={initial?.nextDate ?? defaultDate}
            onChange={(e) => {
              setNextDate(e.target.value);
              if (freq === "monthly") {
                const day = dayOfMonth(e.target.value);
                if (day) setMonthlyDay(day);
              }
            }}
            required
          />
        </label>
        <label className="field-label flex flex-col gap-2">
          Remind days before
          <input
            name="remindDaysBefore"
            type="number"
            min="0"
            defaultValue={initial?.remindDaysBefore ?? 1}
            required
          />
        </label>
      </div>

      <div>
        <label className="flex min-h-11 items-center gap-2 px-1 text-[15px] font-semibold">
          <input
            type="checkbox"
            name="allDay"
            defaultChecked={allDay}
            onChange={(e) => setAllDay(e.target.checked)}
            className="h-5 w-5 accent-accent"
          />
          All day
        </label>
        {!allDay && (
          <div className="mt-2 grid grid-cols-2 gap-3">
            <label className="field-label flex flex-col gap-2">
              Start time
              <input name="startTime" type="time" defaultValue={initial?.startTime ?? ""} required={!allDay} />
            </label>
            <label className="field-label flex flex-col gap-2">
              End time (optional)
              <input name="endTime" type="time" defaultValue={initial?.endTime ?? ""} />
            </label>
          </div>
        )}
      </div>

      <fieldset className="mt-2">
        <legend className="field-label mb-2">Repeats</legend>
        <SegmentedControl
          label="Repeats"
          options={FREQ_OPTIONS}
          value={freq}
          onChange={(f) => {
            setFreq(f);
            if (f === "monthly") {
              const day = dayOfMonth(nextDate);
              if (day) setMonthlyDay(day);
            }
          }}
        />
        {freq === "monthly" && (
          <label className="mt-2 flex items-center gap-2 px-1 text-sm">
            Day of month
            <input
              type="number"
              min="1"
              max="31"
              value={monthlyDay}
              onChange={(e) => setMonthlyDay(Number(e.target.value))}
              className="w-20"
            />
          </label>
        )}
        {freq === "months" && (
          <label className="mt-2 flex items-center gap-2 px-1 text-sm">
            Every
            <input
              type="number"
              min="1"
              value={monthsInterval}
              onChange={(e) => setMonthsInterval(Number(e.target.value))}
              className="w-20"
            />
            months
          </label>
        )}
      </fieldset>

      <label className="flex min-h-11 items-center gap-2 px-1 text-[15px] font-semibold">
        <input
          type="checkbox"
          name="active"
          defaultChecked={initial?.active ?? true}
          className="h-5 w-5 accent-accent"
        />
        Active (sends reminders)
      </label>

      {state?.error && <p className="text-sm text-danger">{state.error}</p>}

      <SubmitButton className="btn-primary mt-4 w-full" pendingLabel="Saving…" name="intent" value="save">
        {initial ? "Save event" : "Create event"}
      </SubmitButton>
      {initial && (
        <SubmitButton
          formAction={deleteEvent}
          formNoValidate
          className="btn-danger w-full"
          pendingLabel="Deleting…"
          name="intent"
          value="delete"
          onClick={(e) => {
            if (!confirm("Delete this event?")) e.preventDefault();
          }}
        >
          Delete
        </SubmitButton>
      )}
    </form>
  );
}
