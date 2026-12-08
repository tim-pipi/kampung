"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { useRouter } from "next/navigation";
import { SubmitButton } from "@/components/SubmitButton";
import { saveTemplate, deleteTemplate, type FormState } from "./actions";
import type { SplitMethod } from "@/lib/split";
import { SplitEditor } from "../split-editor";
import { CategoryPicker } from "../category-picker";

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
  const router = useRouter();
  const [state, formAction] = useFormState<FormState, FormData>(saveTemplate, undefined);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [payer, setPayer] = useState<number>(initial?.payer ?? meId);

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <input type="hidden" name="slug" value={slug} />
      {initial && <input type="hidden" name="templateId" value={initial.templateId} />}

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2 flex flex-col gap-1 text-sm font-medium">
          <label htmlFor="r-description">Description</label>
          <span className="flex items-center gap-2">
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
          </span>
        </div>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Amount (S$)
          <input
            name="amount"
            type="number"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium">
          Posts on day
          <input
            name="dayOfMonth"
            type="number"
            min="1"
            max="31"
            defaultValue={initial?.dayOfMonth ?? 1}
            required
          />
        </label>
        <label className="col-span-2 flex flex-col gap-1 text-sm font-medium">
          Paid by
          <select name="payer" className="w-full" value={payer} onChange={(e) => setPayer(Number(e.target.value))}>
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.username}
              </option>
            ))}
          </select>
        </label>
      </div>

      <SplitEditor
        members={members}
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

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="active"
          defaultChecked={initial?.active ?? true}
          className="h-4 w-4 accent-accent"
        />
        Active (posts automatically each month)
      </label>

      {state?.error && <p className="text-sm text-danger">{state.error}</p>}

      <div className="flex items-center gap-3">
        <SubmitButton className="btn-primary" pendingLabel="Saving…" name="intent" value="save">
          {initial ? "Save template" : "Create template"}
        </SubmitButton>
        <button type="button" className="btn-ghost" onClick={() => router.back()}>
          Cancel
        </button>
        {initial && (
          <SubmitButton
            formAction={deleteTemplate}
            formNoValidate
            className="btn-danger ml-auto"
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
      </div>
    </form>
  );
}
