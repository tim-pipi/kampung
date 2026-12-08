"use client";

import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/SubmitButton";
import { settleUp, type FormState } from "../actions";

type Member = { id: number; username: string; color: string };

export function TransferForm({ slug, members, meId }: { slug: string; members: Member[]; meId: number }) {
  const [state, formAction] = useFormState<FormState, FormData>(settleUp, undefined);
  const name = (m: Member) => (m.id === meId ? `${m.username} (me)` : m.username);
  return (
    <form action={formAction} className="flex flex-col gap-2">
      <input type="hidden" name="slug" value={slug} />
      <label htmlFor="t-from" className="field-label mt-2">From</label>
      <select id="t-from" name="from" defaultValue={meId} className="w-full">
        {members.map((m) => (
          <option key={m.id} value={m.id}>{name(m)}</option>
        ))}
      </select>
      <label htmlFor="t-to" className="field-label mt-2">To</label>
      <select id="t-to" name="to" defaultValue="" required className="w-full">
        <option value="" disabled>Select</option>
        {members.map((m) => (
          <option key={m.id} value={m.id}>{name(m)}</option>
        ))}
      </select>
      <label htmlFor="t-amount" className="field-label mt-2">Amount</label>
      <AmountInput id="t-amount" />
      <label htmlFor="t-note" className="field-label mt-2">Note</label>
      <input id="t-note" name="note" placeholder="Optional" maxLength={120} className="w-full" />
      {state?.error && <p className="px-1 text-sm text-danger">{state.error}</p>}
      <SubmitButton className="btn-primary mt-4 w-full" pendingLabel="Saving…">
        Add
      </SubmitButton>
    </form>
  );
}

// Pill amount field with an "S$" prefix inside it.
export function AmountInput({
  id,
  value,
  onChange,
}: {
  id: string;
  value?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <div className="relative">
      <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-inkmuted">
        S$
      </span>
      <input
        id={id}
        name="amount"
        type="number"
        step="0.01"
        min="0.01"
        inputMode="decimal"
        placeholder="0.00"
        required
        value={value}
        onChange={onChange && ((e) => onChange(e.target.value))}
        className="tnum w-full !pl-11"
      />
    </div>
  );
}
