import { describe, expect, it } from "vitest";
import { selectBudget, spendingByCategory, spendingByPayee } from "@/lib/spending";
import type { Budget, Transaction } from "@/lib/ynab";

const budget = (name: string, last_modified_on: string | null): Budget => ({
  id: name,
  name,
  last_modified_on,
  currency_format: null,
});

let n = 0;
const txn = (
  date: string,
  amount: number,
  payee_name: string | null,
  category_name: string | null,
): Transaction => ({ id: String(n++), date, amount, payee_name, category_name });

describe("selectBudget", () => {
  const budgets = [
    budget("Old", "2025-01-01T00:00:00Z"),
    budget("Family", "2026-03-01T00:00:00Z"),
    budget("Never opened", null),
  ];

  it("defaults to the most recently modified budget, not the first", () => {
    expect(selectBudget(budgets)).toEqual({ budget: budgets[1] });
    expect(budgets[0].name).toBe("Old"); // input is not reordered
  });

  it("matches part of a name in any case", () => {
    expect(selectBudget(budgets, "fam")).toEqual({ budget: budgets[1] });
  });

  it("lists the available budgets when nothing matches", () => {
    const result = selectBudget(budgets, "Trip");
    expect(result).toEqual({
      error: 'No budget matching "Trip". Available: Old, Family, Never opened.',
    });
  });
});

describe("spendingByCategory", () => {
  it("sums outflows, ignores income, and sorts largest first", () => {
    expect(
      spendingByCategory([
        txn("2026-01-01", -5_000, "Cafe", "Coffee"),
        txn("2026-01-02", -20_500, "Store", "Groceries"),
        txn("2026-01-03", -2_500, "Cafe", "Coffee"),
        txn("2026-01-04", 900_000, "Employer", "Income"),
        txn("2026-01-05", -1_000, "Unknown", null),
      ]),
    ).toEqual([
      { name: "Groceries", value: 20.5 },
      { name: "Coffee", value: 7.5 },
      { name: "Uncategorized", value: 1 },
    ]);
  });
});

describe("spendingByPayee", () => {
  const txns = [
    txn("2026-02-10", -8_000, "Panda Express #12", "Dining"),
    txn("2026-01-05", -12_500, "PANDA EXPRESS", "Dining"),
    txn("2026-01-20", -7_500, "Panda Express", "Dining"),
    txn("2026-01-21", 7_500, "Panda Express", "Dining"), // refund
    txn("2026-01-22", -50_000, "Shell", "Gas"),
    txn("2026-01-23", -1_000, null, null),
  ];

  it("groups matching outflows by month in date order", () => {
    expect(spendingByPayee(txns, "panda express")).toEqual({
      total: 28,
      transactionCount: 3,
      byMonth: [
        { month: "2026-01", amount: 20 },
        { month: "2026-02", amount: 8 },
      ],
    });
  });

  it("returns zero when nothing matches", () => {
    expect(spendingByPayee(txns, "Netflix")).toEqual({
      total: 0,
      transactionCount: 0,
      byMonth: [],
    });
  });
});
