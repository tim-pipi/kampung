import { describe, expect, it } from "vitest";
import { myPosition } from "./balances";

describe("myPosition", () => {
  it("owe: sums my outgoing transfers and lists who I pay", () => {
    const p = myPosition({ 1: -1948, 2: 1948 }, [{ from: 1, to: 2, amountCents: 1948 }], 1);
    expect(p).toEqual({ kind: "owe", amountCents: 1948, counterparts: [{ memberId: 2, amountCents: 1948 }] });
  });
  it("owed: lists who pays me", () => {
    const p = myPosition({ 1: 500, 2: -300, 3: -200 }, [{ from: 2, to: 1, amountCents: 300 }, { from: 3, to: 1, amountCents: 200 }], 1);
    expect(p.kind).toBe("owed");
    expect(p.amountCents).toBe(500);
    expect(p.counterparts.map((c) => c.memberId)).toEqual([2, 3]);
  });
  it("square when my net is zero or missing", () => {
    expect(myPosition({}, [], 1)).toEqual({ kind: "square", amountCents: 0, counterparts: [] });
  });
});
