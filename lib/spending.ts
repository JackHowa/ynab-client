import { fromMilliunits, type Budget, type Transaction } from "./ynab";

// Pure budget selection and spending math used by the agent's tools. Kept out
// of the route handler so it can be tested without a runtime or a YNAB token.

/** Choose a budget by name (partial) or default to most-recently modified. */
export function selectBudget(
  budgets: Budget[],
  budgetName?: string,
): { budget: Budget } | { error: string } {
  if (budgetName) {
    const q = budgetName.toLowerCase();
    const match = budgets.find((b) => b.name.toLowerCase().includes(q));
    if (!match)
      return {
        error: `No budget matching "${budgetName}". Available: ${budgets
          .map((b) => b.name)
          .join(", ")}.`,
      };
    return { budget: match };
  }
  const budget = [...budgets].sort((a, b) =>
    (b.last_modified_on ?? "").localeCompare(a.last_modified_on ?? ""),
  )[0];
  return { budget };
}

/** Total outflows per category, largest first (major currency units). */
export function spendingByCategory(
  transactions: Transaction[],
): { name: string; value: number }[] {
  const byCategory: Record<string, number> = {};
  for (const t of transactions) {
    if (t.amount >= 0) continue; // outflows only
    const name = t.category_name ?? "Uncategorized";
    byCategory[name] = (byCategory[name] ?? 0) + -t.amount;
  }
  return Object.entries(byCategory)
    .map(([name, amount]) => ({ name, value: fromMilliunits(amount) }))
    .sort((a, b) => b.value - a.value);
}

/** Outflows to a payee (case-insensitive substring) with a monthly breakdown. */
export function spendingByPayee(transactions: Transaction[], payee: string) {
  const q = payee.toLowerCase();
  const matches = transactions.filter(
    (t) => t.amount < 0 && (t.payee_name ?? "").toLowerCase().includes(q),
  );
  const byMonth: Record<string, number> = {};
  let total = 0;
  for (const t of matches) {
    const spent = -t.amount;
    total += spent;
    const month = t.date.slice(0, 7);
    byMonth[month] = (byMonth[month] ?? 0) + spent;
  }
  return {
    total: fromMilliunits(total),
    transactionCount: matches.length,
    byMonth: Object.entries(byMonth)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount: fromMilliunits(amount) })),
  };
}
