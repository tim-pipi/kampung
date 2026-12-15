"use client";

import { useRef } from "react";
import { useFormState } from "react-dom";
import { SubmitButton } from "@/components/SubmitButton";
import { addItem, type FormState } from "./actions";

// `disabled` is for loading.tsx: shown for real, but typing there would be lost
// when the page replaces it.
export function ShoppingAddForm({ slug, disabled = false }: { slug: string; disabled?: boolean }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useFormState<FormState, FormData>(addItem, undefined);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        formAction(formData);
        formRef.current?.reset();
      }}
      className="mt-4 flex flex-col gap-2 sm:flex-row"
    >
      <input type="hidden" name="slug" value={slug} />
      <fieldset disabled={disabled} className="contents">
      <input
        name="name"
        placeholder="Item, e.g. Dish soap"
        required
        maxLength={120}
        className="flex-1"
      />
      <input
        name="note"
        placeholder="Note (optional)"
        maxLength={120}
        className="flex-1"
      />
      <SubmitButton className="btn-primary shrink-0 px-6" pendingLabel="Adding…">
        Add
      </SubmitButton>
      </fieldset>
      {state?.error && <p className="text-sm text-danger sm:basis-full">{state.error}</p>}
    </form>
  );
}
