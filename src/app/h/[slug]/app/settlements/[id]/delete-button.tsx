"use client";

import { SubmitButton } from "@/components/SubmitButton";
import { deleteSettlement } from "../../actions";

export function DeleteSettlementButton({ slug, settlementId }: { slug: string; settlementId: number }) {
  return (
    <form action={deleteSettlement}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="settlementId" value={settlementId} />
      <SubmitButton
        className="btn-danger min-h-11 border border-danger/40"
        pendingLabel="Deleting…"
        onClick={(e) => {
          if (!confirm("Delete this settlement? This can't be undone.")) e.preventDefault();
        }}
      >
        Delete settlement
      </SubmitButton>
    </form>
  );
}
