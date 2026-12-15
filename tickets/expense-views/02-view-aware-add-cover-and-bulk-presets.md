# 02: View-aware Add defaults, Cover Expense rules and Bulk preset rules

**Type:** dev
**Status:** in-review
**Blocked by:** None
**Owner:** claude

## What to build
Adding an expense picks sensible values from the view you are in, and the Cover and Bulk preset actions are only offered when the selected expenses qualify.

- Daily view: Add opens with the Purchase Date set to the day the Daily view is showing (not today). Other period views keep a blank date. Income's Daily view does the same for its Date.
- CC Transactions view: Add offers only credit accounts (Credit Account, e-Credit, BNPL) in the Accounts picker.
- Pasabuy view: Add opens with the Pasabuy category. Installments view: Add opens with Payment Status "Installment" (installment is a Payment Status, not a category).
- Cover the expense is offered only when every selected expense is on the same credit account. The receipts listed are that account's CC Payments, and a new CC Payment is created on that account.
- Cover the expense is offered in To Pay as well as CC Transactions and Unpaid CC, under the same rule.
- In bulk Edit, Bulk CC Pay is enabled only when every selected expense is on a credit account; Bulk Pasabuy only when every selected expense is in the Pasabuy category. When disabled, the button says why on hover.

## Acceptance criteria
- [x] AC1: In the Daily view, Add opens the form with Purchase Date = the day being viewed (e.g. viewing Dec 11 of a past year gives that Dec 11, not today); in Weekly, Monthly and other views it stays blank.
- [x] AC2: In the CC Transactions view, Add lists only credit accounts (Credit Account, e-Credit, BNPL) in the Accounts picker; other views list all active accounts.
- [x] AC3: In the Pasabuy view, Add opens with the Pasabuy category; in the Installments view, Add opens with Payment Status "Installment".
- [x] AC4: "Cover the expense" opens only when all selected expenses share one credit account; otherwise clicking it shows a notice saying why.
- [x] AC5: The Cover modal lists only CC Payments on that shared account, and "Create & Cover" creates the CC Payment on that account (CC Account is fixed, not choosable).
- [x] AC6: "Cover the expense" appears in the To Pay view under the same rule as AC4.
- [x] AC7: In bulk Edit, Bulk CC Pay applies only when every selected expense is on a credit account, and Bulk Pasabuy only when every selected expense is in the Pasabuy category; otherwise clicking it shows a message saying why.
- [x] AC8: "Create & Cover" pre-fills Payment Amount with the sum of the selected expenses' Installment Amount (an expense with no period count counts its full gross price); the value stays editable.
- [x] AC9: New Expense in the CC Transactions, Installments and Pasabuy views starts with the first active credit account selected (an account picked in the Filters panel still wins); To Pay and the period views are unchanged.
- [x] AC10: In Income's Daily view, New Income opens with Date = the day being viewed; Income's other views keep a blank Date.

## Inputs
- Request 2026-12-15 (owner, in chat): Daily Add = today; CC Transactions Add = credit accounts only; Pasabuy Add = Pasabuy category, "same for installment"; Cover only for same-credit-account selections, CC payment on that account; Cover in To Pay; Bulk CC Pay / Bulk Pasabuy gated.
- "Same for installment" read as Payment Status "Installment" in the Installments view, since no Installment category exists.

## Evidence
- Commits:
- PR:
- Tests: npx vitest run → 861 passed, 37 skipped (adds income-daily-default.test.tsx) (new lib/expense-selection-rules.test.ts, components/pages/expense-view-actions.test.tsx; bulk-actions.test.tsx Cover case moved to a credit-account expense). npm run typecheck clean; eslint 0 errors. npm run test:e2e → 55 passed; new e2e/expense-view-actions.spec.ts → 8 passed (AC1–AC10) against the built Electron app. After the requirement change: full e2e 54 passed + 2 setup timeouts under load average ~700; both specs (expense-formulas, money-lent) passed 8/8 on rerun.
- Review:
- Docs updated: wiki/desktop/ui-ux-redesign.md, wiki/desktop/desktop-testing-strategy.md, wiki/desktop/development-plan.md

## Progress log
### 2026-12-15 claude
- Did: Wrote the ticket from the owner's request.
- Next: Tests first, then the form defaults, Cover rules and Bulk preset rules.

### 2026-12-15 claude
- Did: Form defaults (Daily today, Installments → Installment, CC Transactions credit-only accounts); coverEligibility / bulkPresetAvailability rules; Cover disabled with reason, offered in To Pay, modal locked to the shared card; Bulk CC Pay / Bulk Pasabuy disabled with reason. Installed an unsigned local build (npm run pack) in /Applications on the owner's Mac; previous 3.2.3 app kept as a backup.
- Next: Owner tries it with real data; commit and release.

### 2026-12-15 claude
- Requirement change (owner, after trying the installed build): a disabled Cover button gave no reason when clicked, so ineligible Cover and Bulk presets now stay clickable and show why (AC4, AC7 reworded). New: Create & Cover pre-fills Payment Amount with the summed Installment Amount (AC8); New Expense in CC Transactions, Installments and Pasabuy starts on the first credit account (AC9).

### 2026-12-15 claude
- Did: Cover and Bulk CC Pay / Bulk Pasabuy stay clickable; an ineligible Cover shows a toast with the reason, an ineligible preset shows the reason in the bulk-edit modal. Create & Cover pre-fills Payment Amount with Σ(Installment Amount, or gross when no period count). New Expense in CC Transactions / Installments / Pasabuy starts on the first credit account (filter account wins). Reinstalled the build in /Applications.
- Next: Owner tries it; commit and release.

### 2026-12-15 claude
- Requirement change (owner): Daily's automatic date must be the day the Daily view is showing (selected day and year), not today's date. Applies to Income's Daily view as well (AC1 reworded, AC10 added).

### 2026-12-15 claude
- Did: Daily New Expense uses the viewed day (selectedDate) instead of today; Income's Daily New Income does the same. Unit tests pin "today" to a different date; e2e steps back one day before adding. Full e2e 63 passed. Quit and reinstalled the app in /Applications with the owner's OK.
- Next: Commit.
