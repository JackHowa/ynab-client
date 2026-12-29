import "server-only";
import { DEMO_ACCOUNTS, DEMO_BUDGET, DEMO_TRANSACTIONS } from "./demo-data";
import { spendingByCategory, spendingByPayee } from "./spending";
import { fromMilliunits } from "./ynab";

/** A question plus the generative component (tool name + args) that answers it. */
export interface Example {
  question: string;
  name: string;
  args: Record<string, unknown>;
}

const currency = DEMO_BUDGET.currency_format?.iso_code ?? "";

function payeeExample(payee: string): Example {
  return {
    question: `How much have I spent at ${payee} over time?`,
    name: "spendOverTimeChart",
    args: {
      title: `${payee} spending`,
      currency,
      points: spendingByPayee(DEMO_TRANSACTIONS, payee).byMonth,
    },
  };
}

/**
 * Sample answers for /example, computed from the demo budget with the same
 * spending functions the agent's tools use. No model call, so no API key.
 */
export function getExamples(): Example[] {
  return [
    {
      // Rent is about 85% of demo spending and would hide every other slice.
      question: "Show my spending by category, without rent.",
      name: "categoryPieChart",
      args: {
        title: "Spending by category, without rent",
        slices: spendingByCategory(
          DEMO_TRANSACTIONS.filter((t) => t.category_name !== "Housing"),
        ),
      },
    },
    payeeExample("Whole Foods"),
    payeeExample("Panda Express"),
    {
      question: "Show my account balances.",
      name: "budgetCard",
      args: {
        budgetName: DEMO_BUDGET.name,
        currency,
        accounts: DEMO_ACCOUNTS.map((a) => ({
          name: a.name,
          balance: fromMilliunits(a.balance),
        })),
      },
    },
  ];
}
