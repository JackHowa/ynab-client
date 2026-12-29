import { describe, expect, it, vi } from "vitest";
import { YnabApiError, YnabClient } from "@/lib/ynab";

function stubFetch(body: unknown, status = 200) {
  const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) =>
    Response.json(body, { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("YnabClient", () => {
  it("requires a token", () => {
    expect(() => new YnabClient("")).toThrow(/token is required/);
  });

  it("sends the token and encodes ids and dates into the URL", async () => {
    const fetchMock = stubFetch({ data: { transactions: [] } });
    await new YnabClient("test-token").getTransactions("a/b", "2026-01-01");
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe(
      "https://api.ynab.com/v1/budgets/a%2Fb/transactions?since_date=2026-01-01",
    );
    expect(init?.headers).toMatchObject({ Authorization: "Bearer test-token" });
  });

  it("flattens categories and drops hidden and deleted ones", async () => {
    const category = { budgeted: 0, activity: 0, balance: 0 };
    stubFetch({
      data: {
        category_groups: [
          {
            name: "Food",
            categories: [
              { ...category, id: "1", name: "Groceries" },
              { ...category, id: "2", name: "Hidden", hidden: true },
              { ...category, id: "3", name: "Deleted", deleted: true },
            ],
          },
        ],
      },
    });
    const categories = await new YnabClient("t").getCategories("b");
    expect(categories.map((c) => [c.name, c.category_group_name])).toEqual([
      ["Groceries", "Food"],
    ]);
  });

  it("raises YNAB's status and message on failure", async () => {
    stubFetch({ error: { id: "401", name: "unauthorized", detail: "Expired" } }, 401);
    const error = await new YnabClient("t").getBudgets().catch((e) => e);
    expect(error).toBeInstanceOf(YnabApiError);
    expect(error.status).toBe(401);
    expect(error.message).toContain("Expired");
  });
});
