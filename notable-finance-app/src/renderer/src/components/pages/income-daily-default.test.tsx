// @vitest-environment jsdom
// expense-views/02#AC10: New Income in the Daily view starts on the day being viewed.
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitForElementToBeRemoved, within } from "@testing-library/react";
import { renderPage } from "../../../../../test/render-page";
import { ok } from "../../../../../test/mock-window-api";
import { IncomePage } from "./income";
import type { IncomeViewMode } from "@/types/finance";

async function openNewIncome(viewMode: IncomeViewMode) {
  renderPage(<IncomePage viewMode={viewMode} onViewModeChange={vi.fn()} selectedDate="2025-12-11" />, {
    apiOverrides: {
      accounts: { list: vi.fn(async () => ok([])) },
      categories: { income: vi.fn(async () => ok([])), expense: vi.fn(async () => ok([])) },
      incomes: { list: vi.fn(async () => ok([])) },
    },
  });
  await waitForElementToBeRemoved(() => screen.queryByText("Querying Notion…"));
  fireEvent.click(screen.getByRole("button", { name: /New Income/ }));
  const dialog = await screen.findByRole("dialog");
  return within(dialog).getByText("Date", { selector: "span, label" }).closest("label")!.querySelector("input")!;
}

afterEach(() => vi.useRealTimers());

describe("New Income date by view (expense-views/02#AC10)", () => {
  it("Daily view starts on the viewed day (Dec 11 of the viewed year), not today", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 9, 0));
    expect((await openNewIncome("Daily")).value).toBe("2025-12-11");
  });

  it("Monthly view keeps a blank Date", async () => {
    expect((await openNewIncome("Monthly")).value).toBe("");
  });
});
