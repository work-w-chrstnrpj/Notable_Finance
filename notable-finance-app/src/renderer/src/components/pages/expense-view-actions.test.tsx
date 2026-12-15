// @vitest-environment jsdom
// expense-views/02: view-aware Add defaults, Cover Expense rules and Bulk preset rules.
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor, waitForElementToBeRemoved, within } from "@testing-library/react";
import { renderPage } from "../../../../../test/render-page";
import { ok } from "../../../../../test/mock-window-api";
import { ExpensePage } from "./expense";
import type { ExpenseViewMode } from "@/types/finance";
import type { IncomeRecordDto } from "@shared/finance.types";

const base = { icon: null, information: "", startingBalance: 0, currentBalance: 0, creditLimit: null, availableLimit: null, creditPoints: null, annualFee: null, paymentNetwork: null, cardNumbers: null, billingDay: null, dueDay: null, totalIncomes: null, totalExpenses: null, totalPasabuy: null, totalCcDebtTransfer: null, qrCode: null, inactive: false, notionSynced: true };
const cash = { ...base, id: "cash", name: "Main Wallet", type: "Cash" as const };
const visa = { ...base, id: "visa", name: "Visa Card", type: "Credit Account" as const };
const master = { ...base, id: "master", name: "Master Card", type: "Credit Account" as const };
const bnpl = { ...base, id: "bnpl", name: "Pay Later", type: "BNPL" as const };
const groceries = { id: "groc", name: "Groceries", monthlyBudget: 0, auxiliary: false, icon: null };
const pasabuy = { id: "pas", name: "Pasabuy", monthlyBudget: 0, auxiliary: false, icon: null };

function expense(id: string, accountId: string, categoryId = "groc", money: { amount?: number; interest?: number; periodCount?: number | null } = {}) {
  return {
    id, description: `Item ${id}`, purchaseDate: "2026-07-10", datePaid: null, amount: money.amount ?? 100, interest: money.interest ?? 0,
    accountId, categoryId, paymentStatus: "Unpaid" as const, paymentFrequency: null, periodCount: money.periodCount ?? null,
    bnplAdjustment: null, paidPeriod: null, pasabuyer: null, pasabuyStatus: null, pasabuyDateOfPayment: null,
    pasabuyPaidPeriod: null, pasabuyAccountReceiverId: null, pasabuyBalance: 0, ccLinkPaymentReceiptId: null,
  };
}

const payment = (id: string, name: string, accountId: string): IncomeRecordDto => ({
  id, name, date: "2026-07-15", grossIncome: 0, capitalExpenditure: 0, accountId,
  categoryId: "credit-card-payment", ccPaymentCoveredIds: [],
});

async function renderExpense(viewMode: ExpenseViewMode, records: ReturnType<typeof expense>[], extra: Record<string, unknown> = {}) {
  renderPage(<ExpensePage viewMode={viewMode} onViewModeChange={vi.fn()} selectedDate="2026-07-15" />, {
    apiOverrides: {
      accounts: { list: vi.fn(async () => ok([cash, visa, master, bnpl])) },
      categories: { income: vi.fn(async () => ok([])), expense: vi.fn(async () => ok([groceries, pasabuy])) },
      expenses: { list: vi.fn(async () => ok(records)) },
      incomes: { list: vi.fn(async () => ok([])) },
      ...extra,
    },
  });
  await waitForElementToBeRemoved(() => screen.queryByText("Querying Notion…"));
}

function field(label: string) {
  const dialog = screen.getByRole("dialog");
  return within(dialog).getByText(label, { selector: "span, label" }).closest("label") as HTMLElement;
}

async function openAdd() {
  fireEvent.click(screen.getByRole("button", { name: /New Expense/ }));
  await screen.findByRole("dialog");
}

function selectRows(n: number) {
  const buttons = screen.getAllByRole("button", { name: "Select row" });
  for (let i = 0; i < n; i++) fireEvent.click(buttons[i]);
}

afterEach(() => vi.useRealTimers());

describe("Add defaults by view", () => {
  it("Daily view: Purchase Date starts as the viewed day, not today (expense-views/02#AC1)", async () => {
    // Today is 2026-12-15, but the Daily view shows 2026-07-15 (renderExpense's selectedDate).
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 15, 9, 0));
    await renderExpense("Daily", []);
    await openAdd();
    expect(within(field("Purchase Date")).getByDisplayValue("2026-07-15")).toBeInTheDocument();
  });

  it("Weekly view: Purchase Date stays blank (expense-views/02#AC1)", async () => {
    await renderExpense("Weekly", []);
    await openAdd();
    expect((field("Purchase Date").querySelector("input") as HTMLInputElement).value).toBe("");
  });

  it("CC Transactions view: Accounts lists credit accounts only (expense-views/02#AC2)", async () => {
    await renderExpense("CC Transaction", []);
    await openAdd();
    fireEvent.click(within(field("Accounts")).getByRole("combobox"));
    const names = within(screen.getByRole("listbox")).getAllByRole("option").map((o) => o.textContent);
    expect([...names].sort()).toEqual(["Master Card", "Pay Later", "Visa Card", "— None —"]);
  });

  it("Monthly view: Accounts lists every active account (expense-views/02#AC2)", async () => {
    await renderExpense("Monthly", []);
    await openAdd();
    fireEvent.click(within(field("Accounts")).getByRole("combobox"));
    expect(within(screen.getByRole("listbox")).getByText("Main Wallet")).toBeInTheDocument();
  });

  for (const mode of ["CC Transaction", "Installments", "Pasabuy"] as ExpenseViewMode[]) {
    it(`${mode} view: Account starts on the first credit account (expense-views/02#AC9)`, async () => {
      await renderExpense(mode, []);
      await openAdd();
      expect(within(field("Accounts")).getByRole("combobox")).toHaveTextContent("Master Card");
    });
  }

  it("To Pay view: Account starts blank (expense-views/02#AC9)", async () => {
    await renderExpense("To pay", []);
    await openAdd();
    expect(within(field("Accounts")).getByRole("combobox")).toHaveTextContent("— None —");
  });

  it("Pasabuy view: Category starts as Pasabuy (expense-views/02#AC3)", async () => {
    await renderExpense("Pasabuy", []);
    await openAdd();
    expect(within(field("Categories")).getByRole("combobox")).toHaveTextContent("Pasabuy");
  });

  it("Installments view: Payment Status starts as Installment (expense-views/02#AC3)", async () => {
    await renderExpense("Installments", []);
    await openAdd();
    // Payment Status only renders once a credit account is chosen.
    fireEvent.click(within(field("Accounts")).getByRole("combobox"));
    fireEvent.click(within(screen.getByRole("listbox")).getByText("Visa Card"));
    expect(within(field("Payment Status")).getByRole("combobox")).toHaveValue("Installment");
  });
});

describe("Cover the expense", () => {
  it("is enabled for one shared credit account and only lists that account's receipts (expense-views/02#AC4, AC5)", async () => {
    const update = vi.fn(async () => ok(payment("p-visa", "Visa July", "visa")));
    await renderExpense("CC Transaction", [expense("a", "visa"), expense("b", "visa")], {
      incomes: {
        list: vi.fn(async () => ok([payment("p-visa", "Visa July", "visa"), payment("p-master", "Master July", "master")])),
        update,
      },
    });
    selectRows(2);
    fireEvent.click(await screen.findByRole("button", { name: "Cover the expense" }));
    expect(await screen.findByRole("radio", { name: /Visa July/ })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: /Master July/ })).toBeNull();
    fireEvent.click(screen.getByRole("radio", { name: /Visa July/ }));
    fireEvent.click(screen.getByRole("button", { name: "Cover" }));
    await waitFor(() => expect(update).toHaveBeenCalledWith("p-visa", { addCcPaymentCoveredIds: ["a", "b"] }));
  });

  it("creates the new CC Payment on the shared account (expense-views/02#AC5)", async () => {
    const create = vi.fn(async () => ok(payment("new", "CC Payment — x", "visa")));
    await renderExpense("CC Transaction", [expense("a", "visa"), expense("b", "visa", "groc", { amount: 300, interest: 30, periodCount: 3 })], {
      incomes: { list: vi.fn(async () => ok([])), create },
    });
    selectRows(2);
    fireEvent.click(await screen.findByRole("button", { name: "Cover the expense" }));
    fireEvent.click(await screen.findByRole("button", { name: "New" }));
    const ccAccount = within(field("CC Account")).getByRole("combobox");
    expect(ccAccount).toHaveValue("visa");
    expect(ccAccount).toBeDisabled();
    // AC8: 100 (no period count → full gross) + 330 / 3 = 210.00, still editable.
    const amount = within(field("Payment Amount")).getByRole("textbox");
    expect(amount).toHaveValue("210.00");
    fireEvent.change(amount, { target: { value: "250" } });
    fireEvent.click(screen.getByRole("button", { name: "Create & Cover" }));
    await waitFor(() => expect(create).toHaveBeenCalledWith(expect.objectContaining({
      accountId: "visa", grossIncome: 250, ccPaymentCoveredIds: expect.arrayContaining(["a", "b"]),
    })));
  });

  it("explains why when the selection spans two credit accounts (expense-views/02#AC4)", async () => {
    await renderExpense("CC Transaction", [expense("a", "visa"), expense("b", "master")]);
    selectRows(2);
    fireEvent.click(await screen.findByRole("button", { name: "Cover the expense" }));
    expect(await screen.findByText(/same credit account/i)).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: /Cover 2 Expenses/ })).toBeNull();
  });

  it("is offered in To Pay for a credit-account selection (expense-views/02#AC6)", async () => {
    await renderExpense("To pay", [expense("a", "visa")]);
    selectRows(1);
    expect(await screen.findByRole("button", { name: "Cover the expense" })).toBeEnabled();
  });

  it("explains why in To Pay for a cash selection (expense-views/02#AC6)", async () => {
    await renderExpense("To pay", [expense("a", "cash")]);
    selectRows(1);
    fireEvent.click(await screen.findByRole("button", { name: "Cover the expense" }));
    expect(await screen.findByText(/on a credit account can be covered/i)).toBeInTheDocument();
  });
});

describe("Bulk presets in bulk Edit (expense-views/02#AC7)", () => {
  async function openBulkEdit(records: ReturnType<typeof expense>[]) {
    await renderExpense("Monthly", records);
    selectRows(records.length);
    fireEvent.click(await screen.findByRole("button", { name: /^Edit$/ }));
    await screen.findByText(/Bulk edit/);
  }

  it("applies Bulk CC Pay for credit accounts and explains why Bulk Pasabuy can't apply", async () => {
    await openBulkEdit([expense("a", "visa"), expense("b", "bnpl")]);
    fireEvent.click(screen.getByRole("button", { name: "Bulk Pasabuy" }));
    expect(screen.getByText(/Bulk Pasabuy needs every selected expense/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Bulk CC Pay" }));
    expect(screen.queryByText(/Bulk Pasabuy needs every selected expense/)).toBeNull();
    expect(screen.getByDisplayValue("Paid")).toBeInTheDocument();
  });

  it("explains why Bulk CC Pay can't apply to a cash expense and applies Bulk Pasabuy for Pasabuy rows", async () => {
    await openBulkEdit([expense("a", "cash", "pas"), expense("b", "visa", "pas")]);
    fireEvent.click(screen.getByRole("button", { name: "Bulk CC Pay" }));
    expect(screen.getByText(/Bulk CC Pay needs every selected expense to be on a credit account/)).toBeInTheDocument();
    expect(screen.queryByDisplayValue("Paid")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Bulk Pasabuy" }));
    expect(screen.queryByText(/Bulk CC Pay needs every selected expense/)).toBeNull();
  });
});
