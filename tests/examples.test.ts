import { describe, expect, it } from "vitest";
import { BudgetCardProps } from "@/components/generative/BudgetCard";
import { CategoryPieChartProps } from "@/components/generative/CategoryPieChart";
import { SpendOverTimeChartProps } from "@/components/generative/SpendOverTimeChart";
import { getExamples } from "@/lib/examples";

const SCHEMAS = {
  budgetCard: BudgetCardProps,
  categoryPieChart: CategoryPieChartProps,
  spendOverTimeChart: SpendOverTimeChartProps,
};

describe("example page", () => {
  it("passes each component the arguments it expects", () => {
    for (const { name, args } of getExamples()) {
      expect(Object.keys(SCHEMAS)).toContain(name);
      const result = SCHEMAS[name as keyof typeof SCHEMAS].safeParse(args);
      expect(result.success, name).toBe(true);
    }
  });

  it("has data to draw, and leaves rent out of the category chart", () => {
    const [pie, groceries] = getExamples();
    const { slices } = CategoryPieChartProps.parse(pie.args);
    expect(slices.length).toBeGreaterThan(1);
    expect(slices.map((s) => s.name)).not.toContain("Housing");

    const { points } = SpendOverTimeChartProps.parse(groceries.args);
    expect(points).toHaveLength(6);
    expect(points[0]).toEqual({ month: "2026-01", amount: 120 });
  });
});
