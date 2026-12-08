import { cache } from "react";
import { db } from "@/db";
import { expenses, expenseShares, settlements } from "@/db/schema";
import { eq, inArray } from "drizzle-orm";
import { computeNet, simplify, type Transfer } from "@/lib/balances";

// Net balances + simplified transfers for a house. cache() dedupes it to one
// fetch per request. Shares are selected via a subquery on house expenses so
// all three queries run in parallel instead of waiting on the expense ids.
export const loadLedger = cache(
  async (houseId: number): Promise<{ net: Record<number, number>; transfers: Transfer[] }> => {
    const [exp, setl, shares] = await Promise.all([
      db().query.expenses.findMany({ where: eq(expenses.houseId, houseId) }),
      db().query.settlements.findMany({ where: eq(settlements.houseId, houseId) }),
      db().query.expenseShares.findMany({
        where: inArray(
          expenseShares.expenseId,
          db().select({ id: expenses.id }).from(expenses).where(eq(expenses.houseId, houseId))
        ),
      }),
    ]);
    const sharesByExpense = new Map<number, { memberId: number; shareCents: number }[]>();
    for (const s of shares) {
      const list = sharesByExpense.get(s.expenseId) ?? [];
      list.push({ memberId: s.memberId, shareCents: s.shareCents });
      sharesByExpense.set(s.expenseId, list);
    }
    const net = computeNet(
      exp.map((e) => ({ payerMemberId: e.payerMemberId, shares: sharesByExpense.get(e.id) ?? [] })),
      setl
    );
    return { net, transfers: simplify(net) };
  }
);
