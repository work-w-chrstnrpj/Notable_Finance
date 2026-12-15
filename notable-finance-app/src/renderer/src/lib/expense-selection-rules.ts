import { isCreditLikeAccountType } from "@/lib/finance-rules";
import type { Account } from "@/types/finance";

/** Either the action is available, or it is not and `reason` says why (shown on hover). */
export type Availability = { ok: true } | { ok: false; reason: string };

type SelectedExpense = { accountId: string | null | undefined; categoryId: string | null | undefined };

function onCreditAccount(record: SelectedExpense, accountById: Map<string, Account>): boolean {
  const account = accountById.get(record.accountId ?? "");
  return Boolean(account && isCreditLikeAccountType(account.type));
}

/**
 * Cover the expense links the selection to one CC Payment, and a CC Payment pays one card, so
 * every selected expense must sit on the same credit account. That account is returned so the
 * Cover modal can list and create receipts on it.
 */
export function coverEligibility(
  records: SelectedExpense[],
  accountById: Map<string, Account>,
): { ok: true; accountId: string } | { ok: false; reason: string } {
  if (records.length === 0) return { ok: false, reason: "Select at least one expense." };
  if (!records.every((r) => onCreditAccount(r, accountById))) {
    return { ok: false, reason: "Only expenses on a credit account can be covered." };
  }
  const accountIds = new Set(records.map((r) => r.accountId as string));
  if (accountIds.size > 1) {
    return { ok: false, reason: "Select expenses on the same credit account to cover them together." };
  }
  return { ok: true, accountId: [...accountIds][0] };
}

/** Bulk CC Pay needs every expense on a credit account; Bulk Pasabuy needs every expense in a Pasabuy category. */
export function bulkPresetAvailability(
  records: SelectedExpense[],
  accountById: Map<string, Account>,
  pasabuyCategoryIds: Set<string>,
): { ccPay: Availability; pasabuy: Availability } {
  const ccPay: Availability = records.length > 0 && records.every((r) => onCreditAccount(r, accountById))
    ? { ok: true }
    : { ok: false, reason: "Bulk CC Pay needs every selected expense to be on a credit account." };
  const pasabuy: Availability = records.length > 0 &&
    records.every((r) => pasabuyCategoryIds.has(r.categoryId ?? ""))
    ? { ok: true }
    : { ok: false, reason: "Bulk Pasabuy needs every selected expense to be in the Pasabuy category." };
  return { ccPay, pasabuy };
}
