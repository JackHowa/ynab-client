import { describe, expect, it } from "vitest";
import { demoCategoryBudgets, demoMonthSummary } from "@/lib/demo-data";

describe("demo budget", () => {
  it("counts only the current month, not all six", () => {
    const housing = demoCategoryBudgets().find((c) => c.name === "Housing");
    // One month's rent. Six months would be 11,100.
    expect(housing).toEqual({
      name: "Housing",
      budgeted: 2130,
      spent: 1850,
      remaining: 280,
    });
  });

  it("gives the same totals by category and for the month", () => {
    const categories = demoCategoryBudgets();
    const summary = demoMonthSummary();
    const total = (key: "budgeted" | "spent") =>
      categories.reduce((sum, c) => sum + c[key], 0);

    expect(summary.month).toBe("2026-06-01");
    expect(summary.budgeted).toBeCloseTo(total("budgeted"), 2);
    expect(summary.spent).toBeCloseTo(total("spent"), 2);
    expect(summary.toBeBudgeted).toBeCloseTo(summary.income - summary.budgeted, 2);
  });
});
