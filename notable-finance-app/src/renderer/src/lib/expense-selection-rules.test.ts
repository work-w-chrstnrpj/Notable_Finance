import { describe, expect, it } from "vitest";
import { bulkPresetAvailability, coverEligibility } from "./expense-selection-rules";
import type { Account, AccountType } from "@/types/finance";

const acct = (id: string, type: AccountType) => ({ id, type } as Account);
const accountById = new Map([
  ["cash", acct("cash", "Cash")],
  ["cc1", acct("cc1", "Credit Account")],
  ["cc2", acct("cc2", "e-Credit")],
  ["bnpl", acct("bnpl", "BNPL")],
]);
const rec = (accountId: string, categoryId = "groc") => ({ accountId, categoryId });

describe("coverEligibility (expense-views/02#AC4)", () => {
  it("allows a selection that shares one credit account and names it", () => {
    expect(coverEligibility([rec("cc1"), rec("cc1")], accountById)).toEqual({ ok: true, accountId: "cc1" });
  });
  it("accepts BNPL as a credit account", () => {
    expect(coverEligibility([rec("bnpl")], accountById)).toEqual({ ok: true, accountId: "bnpl" });
  });
  it("refuses an empty selection", () => {
    expect(coverEligibility([], accountById).ok).toBe(false);
  });
  it("refuses a selection with a non-credit expense", () => {
    const result = coverEligibility([rec("cc1"), rec("cash")], accountById);
    expect(result).toMatchObject({ ok: false });
    expect(result.ok ? "" : result.reason).toMatch(/credit account/i);
  });
  it("refuses a selection spread over two credit accounts", () => {
    const result = coverEligibility([rec("cc1"), rec("cc2")], accountById);
    expect(result).toMatchObject({ ok: false });
    expect(result.ok ? "" : result.reason).toMatch(/same credit account/i);
  });
});

describe("bulkPresetAvailability (expense-views/02#AC7)", () => {
  it("enables CC Pay when every expense is on a credit account, even different ones", () => {
    expect(bulkPresetAvailability([rec("cc1"), rec("bnpl")], accountById, new Set(["pas"])).ccPay).toEqual({ ok: true });
  });
  it("disables CC Pay when any expense is not on a credit account", () => {
    expect(bulkPresetAvailability([rec("cc1"), rec("cash")], accountById, new Set(["pas"])).ccPay.ok).toBe(false);
  });
  it("enables Pasabuy only when every expense is in the Pasabuy category", () => {
    expect(bulkPresetAvailability([rec("cash", "pas"), rec("cc1", "pas")], accountById, new Set(["pas"])).pasabuy).toEqual({ ok: true });
    expect(bulkPresetAvailability([rec("cash", "pas"), rec("cash")], accountById, new Set(["pas"])).pasabuy.ok).toBe(false);
  });
  it("disables Pasabuy when no Pasabuy category exists", () => {
    expect(bulkPresetAvailability([rec("cash", "pas")], accountById, new Set()).pasabuy.ok).toBe(false);
  });
});
