"use client";

import { useMemo, useState } from "react";
import { ChevronsUpDown } from "lucide-react";
import { resolveShares, type SplitConfig, type SplitMethod } from "@/lib/split";
import { fmtSGD } from "@/lib/constants";

type Member = { id: number; username: string; color: string };

const METHODS: { key: SplitMethod; label: string; hint: string }[] = [
  { key: "equal", label: "Equally", hint: "Split evenly among selected people" },
  { key: "exact", label: "Exact amounts", hint: "Enter each person's exact amount (S$)" },
  { key: "percent", label: "Percentages", hint: "Enter each person's percentage" },
  { key: "shares", label: "Shares", hint: "Assign share units, e.g. 2 : 1 : 1 : 1" },
  { key: "adjustment", label: "Adjust ±", hint: "Equal split, then add or subtract S$ per person" },
];

// Shared by the expense and recurring forms. Emits the field names
// parseSplitConfig/saveTemplate read: splitMethod, p_<id>, v_<id>.
export function SplitEditor({
  members,
  meId,
  amount,
  payerId,
  initial,
  defaultMethod,
}: {
  members: Member[];
  meId?: number;
  amount: string;
  payerId: number;
  initial?: { method: SplitMethod; participants: number[]; values: Record<number, number> };
  defaultMethod: SplitMethod;
}) {
  const payer = payerId;
  const [method, setMethod] = useState<SplitMethod>(initial?.method ?? defaultMethod);
  const [participants, setParticipants] = useState<number[]>(
    initial?.participants ?? members.map((m) => m.id)
  );
  const [values, setValues] = useState<Record<number, string>>(
    Object.fromEntries(
      members.map((m) => [m.id, initial?.values[m.id] != null ? String(initial.values[m.id]) : ""])
    )
  );

  const toggle = (id: number) =>
    setParticipants((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const preview = useMemo(() => {
    const cents = Math.round(Number(amount) * 100);
    if (!isFinite(cents) || cents <= 0) return { error: null, shares: null };
    try {
      let config: SplitConfig;
      const num = (id: number) => Number(values[id] || 0);
      switch (method) {
        case "equal":
          config = { method, participants };
          break;
        case "exact":
          config = {
            method,
            amounts: Object.fromEntries(
              participants.filter((id) => num(id) > 0).map((id) => [id, Math.round(num(id) * 100)])
            ),
          };
          break;
        case "percent":
          config = {
            method,
            percents: Object.fromEntries(
              participants.filter((id) => num(id) > 0).map((id) => [id, num(id)])
            ),
          };
          break;
        case "shares":
          config = {
            method,
            shares: Object.fromEntries(
              participants.filter((id) => num(id) > 0).map((id) => [id, num(id)])
            ),
          };
          break;
        case "adjustment":
          config = {
            method,
            participants,
            adjustments: Object.fromEntries(
              participants.filter((id) => num(id) !== 0).map((id) => [id, Math.round(num(id) * 100)])
            ),
          };
          break;
      }
      return { error: null, shares: resolveShares(cents, config, payer) };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Invalid split", shares: null };
    }
  }, [amount, method, participants, values, payer]);

  const showValueInputs = method !== "equal";
  const unit = method === "percent" ? "%" : method === "shares" ? "shares" : "S$";

  return (
    <div>
      <input type="hidden" name="splitMethod" value={method} />
      <div className="flex items-center justify-between">
        <span className="field-label">Split</span>
        <div className="relative">
          <select
            aria-label="Split method"
            value={method}
            onChange={(e) => setMethod(e.target.value as SplitMethod)}
            className="min-h-11 appearance-none border-0 bg-transparent py-0 pl-2 pr-6 text-right text-inkmuted"
          >
            {METHODS.map((m) => (
              <option key={m.key} value={m.key}>
                {m.label}
              </option>
            ))}
          </select>
          <ChevronsUpDown
            className="pointer-events-none absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-inkmuted"
            aria-hidden="true"
          />
        </div>
      </div>
      <p className="px-1 text-xs text-inkmuted">{METHODS.find((m) => m.key === method)?.hint}</p>

      <ul className="group-list mt-2">
        {members.map((m) => {
          const active = participants.includes(m.id);
          return (
            <li key={m.id} className="flex items-center gap-3">
              <label className="flex min-h-11 min-w-0 flex-1 items-center gap-3 py-1">
                <input
                  type="checkbox"
                  name={`p_${m.id}`}
                  checked={active}
                  onChange={() => toggle(m.id)}
                  aria-label={`Split with ${m.username}`}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={`flex h-[22px] w-[22px] flex-none items-center justify-center rounded-full text-xs font-bold peer-focus-visible:ring-2 peer-focus-visible:ring-accent/40 ${
                    active ? "bg-accent text-onaccent" : "border-2 border-line"
                  }`}
                >
                  {active ? "✓" : ""}
                </span>
                <span className="truncate">{m.id === meId ? `${m.username} (me)` : m.username}</span>
              </label>
              {showValueInputs && active && (
                <span className="flex items-center gap-1.5 text-sm text-inkmuted">
                  <input
                    name={`v_${m.id}`}
                    type="number"
                    step={method === "shares" ? "1" : "0.01"}
                    inputMode="decimal"
                    value={values[m.id] ?? ""}
                    onChange={(e) => setValues((v) => ({ ...v, [m.id]: e.target.value }))}
                    aria-label={`${m.username} (${unit})`}
                    className="w-24"
                    placeholder={method === "adjustment" ? "±0.00" : "0"}
                  />
                  {unit}
                </span>
              )}
              <span className="tnum ml-auto font-semibold">
                {preview.shares && preview.shares[m.id] != null
                  ? fmtSGD(preview.shares[m.id])
                  : active
                  ? "—"
                  : ""}
              </span>
            </li>
          );
        })}
      </ul>
      {preview.error && amount && <p className="mt-2 px-1 text-sm text-danger">{preview.error}</p>}
    </div>
  );
}
