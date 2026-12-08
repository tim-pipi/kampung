"use client";

import { useState } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/SubmitButton";
import { SegmentedControl } from "@/components/SegmentedControl";
import { saveExpense, deleteExpense, type FormState } from "../actions";
import type { SplitMethod } from "@/lib/split";
import { SplitEditor } from "../split-editor";
import { CategoryPicker } from "../category-picker";
import { AmountInput, TransferForm } from "./transfer-form";

type Member = { id: number; username: string; color: string };

export function ExpenseForm({
  slug,
  members,
  meId,
  initial,
}: {
  slug: string;
  members: Member[];
  meId: number;
  initial?: {
    expenseId: number;
    description: string;
    amount: number; // dollars
    category: string;
    payer: number;
    splitMethod: SplitMethod;
    values: Record<number, number>; // per-member input value in form units
    participants: number[];
  };
}) {
  const [mode, setMode] = useState<"expense" | "transfer">("expense");
  const [state, formAction] = useFormState<FormState, FormData>(saveExpense, undefined);
  const [amount, setAmount] = useState(initial ? String(initial.amount) : "");
  const [payer, setPayer] = useState<number>(initial?.payer ?? meId);

  return (
    <div className="mt-4 flex flex-col gap-2">
      {!initial && (
        <SegmentedControl
          label="Type"
          value={mode}
          onChange={setMode}
          options={[
            { value: "expense", label: "Expense" },
            { value: "transfer", label: "Transfer" },
          ]}
        />
      )}
      {mode === "transfer" ? (
        <TransferForm slug={slug} members={members} meId={meId} />
      ) : (
        <form action={formAction} className="flex flex-col gap-2">
          <input type="hidden" name="slug" value={slug} />
          {initial && <input type="hidden" name="expenseId" value={initial.expenseId} />}

          <label htmlFor="e-title" className="field-label mt-2">Title</label>
          <div className="flex items-center gap-2">
            <input
              id="e-title"
              name="description"
              defaultValue={initial?.description}
              placeholder="E.g. NTUC run"
              required
              maxLength={120}
              className="min-w-0 flex-1"
            />
            <CategoryPicker defaultValue={initial?.category ?? "Groceries"} />
          </div>

          <label htmlFor="e-amount" className="field-label mt-2">Amount</label>
          <AmountInput id="e-amount" value={amount} onChange={setAmount} />

          <label htmlFor="e-payer" className="field-label mt-2">Paid by</label>
          <select
            id="e-payer"
            name="payer"
            value={payer}
            onChange={(e) => setPayer(Number(e.target.value))}
            className="w-full"
          >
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
              defaultMethod="equal"
              initial={
                initial && {
                  method: initial.splitMethod,
                  participants: initial.participants,
                  values: initial.values,
                }
              }
            />
          </div>

          {state?.error && <p className="px-1 text-sm text-danger">{state.error}</p>}

          <SubmitButton className="btn-primary mt-4 w-full" pendingLabel="Saving…" name="intent" value="save">
            {initial ? "Save changes" : "Add"}
          </SubmitButton>
          {initial && (
            <SubmitButton
              formAction={deleteExpense}
              formNoValidate
              className="btn-danger w-full"
              pendingLabel="Deleting…"
              name="intent"
              value="delete"
              onClick={(e) => {
                if (!confirm("Delete this expense? This can't be undone.")) e.preventDefault();
              }}
            >
              Delete
            </SubmitButton>
          )}
        </form>
      )}
    </div>
  );
}
