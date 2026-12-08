"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/SubmitButton";
import { saveTemplate, deleteTemplate, type FormState } from "./actions";
import type { SplitMethod } from "@/lib/split";
import { SplitEditor } from "../split-editor";
import { CategoryPicker } from "../category-picker";
import { AmountInput } from "../expenses/transfer-form";

type Member = { id: number; username: string; color: string };

export function RecurringForm({
  slug,
  members,
  meId,
  initial,
}: {
  slug: string;
  members: Member[];
  meId: number;
  initial?: {
    templateId: number;
    description: string;
    amount: number;
    category: string;
    dayOfMonth: number;
    payer: number;
    active: boolean;
    splitMethod: SplitMethod;
    values: Record<number, number>;
    participants: number[];
  };
}) {
  const [state, formAction] = useFormState<FormState, FormData>(saveTemplate, undefined);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [payer, setPayer] = useState<number>(initial?.payer ?? meId);

  return (
    <form action={formAction} className="mt-4 flex flex-col gap-2">
      <input type="hidden" name="slug" value={slug} />
      {initial && <input type="hidden" name="templateId" value={initial.templateId} />}

      <label htmlFor="r-description" className="field-label mt-2">Title</label>
      <div className="flex items-center gap-2">
        <input
          id="r-description"
          name="description"
          defaultValue={initial?.description}
          placeholder="e.g. Rent"
          required
          maxLength={120}
          className="min-w-0 flex-1"
        />
        <CategoryPicker defaultValue={initial?.category ?? "Rent"} />
      </div>

      <label htmlFor="r-amount" className="field-label mt-2">Amount</label>
      <AmountInput id="r-amount" value={amount} onChange={setAmount} />

      <label htmlFor="r-day" className="field-label mt-2">Posts on day</label>
      <input
        id="r-day"
        name="dayOfMonth"
        type="number"
        min="1"
        max="31"
        defaultValue={initial?.dayOfMonth ?? 1}
        required
        className="w-full"
      />

      <label htmlFor="r-payer" className="field-label mt-2">Paid by</label>
      <select id="r-payer" name="payer" className="w-full" value={payer} onChange={(e) => setPayer(Number(e.target.value))}>
        {members.map((m) => (
          <option key={m.id} value={m.id}>
            {m.id === meId ? `${m.username} (me)` : m.username}
          </option>
        ))}
      </select>

      <div className="mt-2">
        <SplitEditor
          members={members}
          meId={meId}
          amount={amount}
          payerId={payer}
          defaultMethod="adjustment"
          initial={
            initial && {
              method: initial.splitMethod,
              participants: initial.participants,
              values: initial.values,
            }
          }
        />
      </div>

      <label className="flex min-h-11 items-center gap-2 px-1 text-sm font-medium">
        <input
          type="checkbox"
          name="active"
          defaultChecked={initial?.active ?? true}
          className="h-5 w-5 accent-accent"
        />
        Active (posts automatically each month)
      </label>

      {state?.error && <p className="px-1 text-sm text-danger">{state.error}</p>}

      <SubmitButton className="btn-primary mt-4 w-full" pendingLabel="Saving…" name="intent" value="save">
        {initial ? "Save template" : "Create template"}
      </SubmitButton>
      {initial && (
        <SubmitButton
          formAction={deleteTemplate}
          formNoValidate
          className="btn-danger w-full"
          pendingLabel="Deleting…"
          name="intent"
          value="delete"
          onClick={(e) => {
            if (!confirm("Delete this template? Already-posted expenses stay in the ledger."))
              e.preventDefault();
          }}
        >
          Delete
        </SubmitButton>
      )}
    </form>
  );
}
