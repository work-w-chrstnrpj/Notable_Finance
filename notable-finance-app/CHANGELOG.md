# Changelog

All notable changes to the **Notable Finance desktop app** are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [3.3.0] - 2026-12-15

Expense views now set up New Expense for you, and Cover and the bulk presets explain themselves when they can't be used.

### Added

- **New Expense starts with what the view is about.**
  - **Daily:** Purchase Date is the day you are viewing, not today.
  - **CC Transactions:** only credit accounts are listed.
  - **CC Transactions, Installments and Pasabuy:** the account starts on the first credit account. An account chosen in Filters wins.
  - **Pasabuy:** the category starts on Pasabuy.
  - **Installments:** Payment Status starts on Installment.
- **New Income in the Daily view** starts on the day you are viewing.
- **Cover the expenses is available in To Pay**, under the same rules as CC Transactions.
- **Create & Cover pre-fills Payment Amount** with the total Installment Amount of the selected expenses. An expense with no period count adds its gross price. The amount stays editable.

### Changed

- **Cover works one card at a time.** It opens only when every selected expense is on the same credit account. The Cover window lists only that card's CC Payments, and a new payment is created on that card.
- **Blocked actions tell you why.** Clicking Cover with expenses on different accounts, or on a non-credit account, shows a notice with the reason. In Edit, Bulk CC Pay needs every selected expense on a credit account, and Bulk Pasabuy needs every selected expense in the Pasabuy category. Each says so when you click it.

## [3.2.3] - 2026-12-08

Fixes loan terms that never reached Notion.

### Fixed

- **Loan terms now sync to the Notion Income database.** The app asked Notion for a property named `Period count`, but the Income property is `Period Count`. Notion rejected it, so Interest, Payment Frequency and Period Count were never sent and the record stayed in History as unsynced. The app now uses the right name.

### Changed

- **Sync says so when loan terms could not be sent.** Instead of a plain success, the sync notice and History's Unsynced Items now name the missing Notion property and explain that the record stays pending until it exists.

## [3.2.2] - 2026-12-08

A small fix to syncing borrowings.

### Fixed

- **A new borrowing and its repayment now sync together.** Before, if you entered a repayment linked to a new borrowing and then edited the borrowing, the repayment was sent first, had nothing to link to in Notion, and waited for the next sync. The borrowing is now sent first, so both arrive in one sync.

## [3.2.1] - 2026-11-27

A small fix to the account cards.

### Fixed

- **The back of an account card no longer cuts off its text.** When you flip a credit card, the six figures (limit, available, payments made, purchases, billing and due days, points) and the "Click to flip back" hint line now all fit inside the card at any width. Before, the hint line at the bottom was clipped by the card edge.

## [3.2.0] - 2026-11-24

Accounts shown as real payment cards, fixed calendar periods on every page, budgets that live in Notion, and a tidier Settings and set of tables.

### Added

- **Accounts as cards.** Every account is drawn like a real payment card, with its network logo (Visa, Mastercard and so on), chip, name, type and a masked number such as `•••• •••• •••• 4056`. Credit cards show the amount owed on their face, with a usage bar, the available amount, the limit and a due-date pill beneath. Cards tilt and catch a glare on hover and flip to show the limit, payments, purchases, billing and due days and points. The new look replaces the old Cards view.
- **Cards, Wallet and Table views.** The Accounts switch is now Table | Cards | Wallet. Cards groups accounts as Credit, Debit and savings, and Wallets and cash, under a summary strip (total cash flow, total owed on credit, overall usage, next payment due). Wallet is a picker list on the left and one large card on the right. Table is unchanged.
- **Card finish and account colors** in Settings → Appearance → Accounts. Pick Glass, Metal or Matte for every card, and give each account a color from 18 named swatches (hover a swatch to see its name). Accounts start on an automatic color that never changes when you recolor another card, and Cash is Graphite. These are local preferences and never written to Notion.
- **Payment Network and card numbers from Notion.** The app reads the Accounts database's **Payment Network** select and **Card Numbers & Last 4 Digit** text (for example `16, 4056`). Only the digit count and the last four digits are kept, the rest is drawn as dots, and nothing is written back to Notion.
- **Every period picker has the same seven options:** Daily, Weekly, Monthly, Quarterly, Semi-Annually, Annually and All Records. This covers Income, Expense (which keeps CC Transactions, Pasabuy, To Pay, To Buy and Installments after them), Transfer, CC Payment, Alkansya, Borrowings and Receivables. The date selector reads "Q4 2026 · Oct – Dec" or "H2 2026 · Jul – Dec" and its arrows step one whole quarter or half.
- **Page titles follow the period.** Record pages read "Daily Income", "Weekly Expense", "Quarterly Alkansya", or "All Income Records" for All Records. Expense's special views name themselves: "Pasabuy Expenses", "Credit Card Expenses", "Installments", "To Pay" and "To Buy".
- **Hide the period picker and the view switches on every page.** Two new header icons sit before the Filters icon: Period hides the period picker (Daily to All Records, the Accounts tabs, Monitoring's Monthly to Annually bar) and Views hides the other switches (Table | Cards | Wallet, Default | Custom, Annual Table | Chart). With the Filters icon off too, only the page title and the table remain. Hidden controls keep applying, each page remembers what you hid, and everything is shown by default. Accounts also gets the Filters icon.
- **Hide Expense views.** Settings has an Expense views panel with a switch for each of CC Transactions, Pasabuy, To Pay, To Buy and Installments to hide it from the Expense view picker.
- **New filter options.** Transfer has **Exclude Empty Transfer Account**. CC Payment has **Exclude Non Credit Account** and **Exclude Empty Payer Account**. Expense payment status has **All non-paid statuses** (Unpaid or Installment), and the Pasabuy payment status has **All non-payment fully received**.
- **Custom monthly budget database.** Monitoring's budget switch is now **Default | Custom**. Default uses each expense category's own monthly budget. Custom reads your Custom monthly budget database in Notion and is available once its ID is saved in Notion Configuration. A `Q4 2026`, `H2 2026` or `2026` row is used directly when Monitoring is on that period, a month with no row falls back to its Default budget, and the badge says which rows were used. The app keeps a read-only copy so Monitoring works offline, and Settings shows the database status and an **Add missing columns** button.
- **Remaining is colored by sign.** In Monitoring's budget table, negative Remaining shows red and positive shows green, including the Total row.

### Changed

- **Monitoring's Quarterly and Semi-Annually figures changed.** They now cover whole calendar periods: Q1 is Jan to Mar, Q2 Apr to Jun, Q3 Jul to Sep and Q4 Oct to Dec; H1 is Jan to Jun and H2 is Jul to Dec. Before, they started at the month you had picked and ran forward, and Quarterly spanned 4 months, so income, expense, savings and budget totals for those two views will differ from earlier releases. Monthly and Annually are unchanged.
- **Budgets are edited in Notion, not in the app.** Saving, editing, replacing and deleting a month's budgets and CSV import are gone. CSV export stays in Settings as a read-only copy, and database backups still include the copy. The one-time step that sent local budgets to Notion has been removed.
- **Settings is a two-pane page.** A list of groups on the left (Account, Appearance, Notifications and more) and one group's settings on the right. Every setting shows a title, a short hint and one control, and the "Click here to…" sentences are gone. Each setting does what it did before.
- **Tables look alike everywhere.** One body shade with a clearly different header row, in light and dark, across the data tables, the Monitoring budget table, Accounts, Dashboard and Receivables panels.
- **Columns fit their content.** Money movement tables size each column to its text, share spare width so the table fills its card, and only truncate text that is very long (with a tooltip). A column you dragged keeps its width. CC Payment no longer shows a narrow table with cut-off names.
- **Monitoring's header stays on one row** when the window narrows: the title and Add Forecast on top, the period picker below, then the Default | Custom switch, in the same order as Expense.

### Upgrade notes

- **Notion (optional, for the cards):** add `Payment Network` (select) and `Card Numbers & Last 4 Digit` (text, for example `16, 4056`) to the Accounts database, with exactly these names. A missing property is skipped and the card is drawn plain, so syncing keeps working until you add them.
- **Notion (Custom budgets):** save your Custom monthly budget database's ID in Notion Configuration to turn on **Custom**. Budgets you saved in the app under 3.1.0 are no longer editable here, so make sure the ones you want are in that database.
- **Database:** three additive migrations run on first launch: 0017 and 0018 (two nullable Accounts columns) and 0019 (a table for quarter, half and year budget rows). Nothing is removed or rewritten. The Backup action in Settings makes a copy first if you want one.

## [3.1.0] - 2026-11-21

Loan terms for Borrowings, saved budgets for Monitoring, and resizable columns in every Money movement table.

### Added

- **Loan terms on Borrowings.** A Borrow can carry **Interest** (a flat total), **Payment Frequency** and **Period count**. Borrow ₱150,000 with ₱5,000 interest over 12 months and the loan shows ₱155,000 owed and a **Suggested payment** of ₱12,916.67. The Suggested payment is only a guide: every payment is recorded by hand, in any amount.
- **Linked repayments, from either side.** A repayment links to one loan, and a loan can have many repayments, like a Notion relation. Link from the repayment form's **Loan** picker, or from the loan's edit form, where **Payments** is a multi-select like Covered Expenses on a CC Payment. **Record repayment** from a loan prefills the Suggested payment (never more than what is left) and the link.
- **Remaining balance.** The loan's record modal shows Total owed, Suggested payment, Paid amount, Payments made and Remaining balance. The Borrowings table has a Remaining balance column, and amounts above zero show in red. The Borrow Accounts panel now counts unpaid interest in "still owed". Interest never counts as an expense and never appears in Expense totals, budgets or Monitoring. A Borrowed row with linked repayments but no terms is read as a loan with Interest 0, and loans without terms or links behave exactly as before.
- **Chat knows loan terms.** It can create a loan with terms, link a repayment to a loan by name, and report a loan's Remaining balance. The confirm card shows the computed values read-only.
- **Saved budgets** on Monthly Monitoring. A Notion | Saved toggle picks where budgets come from, in Monthly, Quarterly, Semi-Annually and Annually views; Notion stays the default so current numbers do not change. Save a month's budgets from today's Notion budgets, edit them as a form or as JSON (copy one month's JSON into another), or delete them. Months without a saved set use Notion budgets, and the badge says "No budget saved" or how many months are covered.
- **Budgets CSV import and export.** Export saved budgets or a template, and import with a preview. **Settings → Saved budgets** exports and imports every month at once.
- Saved budgets are local only and are included in database backups. The Reset local database confirmation tells you to export them first. Chat can report budgets from either source (Notion by default); it cannot change saved budgets.

### Changed

- **Column resizing** works in every Money movement table (Income, Expense, Transfer, CC Payment, Alkansya, Borrowings, Receivables). The resize handle is invisible until the pointer hovers over a column edge, then it shows an accent line and a resize cursor. It replaces Expense's always-visible line, so every page behaves alike. Widths still reset on reload.

### Upgrade notes

- **Notion (loan terms):** add these properties to the Income database, with exactly these names. `Interest` (number), `Payment Frequency` (select with Daily, Weekly, Monthly, Bi-monthly, Quarterly, Semi-annually, Annually), `Period count` (number) and `Linked Borrowing` (a two-way relation to Income itself, reverse property named `Payments`). `Payments Made`, `Paid Amount` and `Remaining Balance` are optional computed properties for viewing in Notion; the app neither reads nor writes them. A missing property is skipped, so syncing keeps working until you add them. See `wiki/desktop/borrowings.md`.
- **Database:** two additive migrations run on first launch: 0015 (saved budgets table) and 0016 (four nullable Income columns). Nothing is removed or rewritten. The Backup action in Settings makes a copy first if you want one.
- **macOS:** the build is unsigned, so right-click → Open the first time.

## [3.0.0] - 2026-11-14

The desktop app is now the whole project: the earlier web app and its docs were removed.

### Added

- **Borrowings section** for money you owe, kept out of income totals. Borrowed and Repayment entries are one Income row each in the auxiliary `Borrowed Money` category, stored like a Transfer against a Borrow account (an Auxiliary-type account whose name contains borrow, debt, loan, utang or hiram). **New Record** asks Borrow or Repayment first and pre-fills the title (`Borrow: ` / `Repayment: `). The table shows `Date, Name, Type, Borrow Account, Borrowed Amount, Other Account, Other Amount` with a Net footer, a Type filter, and a **Borrowed Accounts** view listing what is still owed per Borrow account. See `wiki/desktop/borrowings.md`.
- **Receivables types.** Receivables is filtered by Type (Expected Income, Money Lent, Pasabuy) from the filter bar. **New Record** asks Lend Money or Expected Income first; Lend Money pre-fills `Lend Money: ` with the Money Lent category. Amounts are colored: Lend Money yellow, Pasabuy blue, Expected Income green.
- **Settings → Sections** toggles to hide or show CC Payment, Alkansya, Borrowings and Receivables. Records and sync are unaffected.
- **Chat knows the new features.** It can draft Borrowed/Repayment records and Lend Money, answer "how much do I owe" and "how much is owed to me", and explain Borrowings, Money Lent and Sections. It still never deletes, changes settings, runs sync or records a loan repayment.
- Notion page icons: Borrowed Money rows get a blue anchor. Existing synced Transfer, Credit Card Payment and Borrowed Money rows are re-pushed once (migrations 0013 and 0014) so their icons appear, which shows up as pending items until the next sync.

### Changed

- **Separate account filters.** Transfer filters Source Account and Transfer Account (non-credit only). CC Payment filters CC Account (credit accounts only) and Payer Account (non-credit only). Borrowings filters Borrow Account and Other Account.
- The lend button and the standalone repayment button are replaced by the initial type choosers.

### Fixed

- The Cover Expenses modal radio buttons no longer stretch to full width and squeeze the receipt names.
- Workflow forms (Transfer, CC Payment, Borrowings, Receivables, Alkansya) show required-field errors in red and shake the invalid field, including dropdowns, as Expense and Income forms already did.

### Removed

- The web app (`notable-finance-web/`), its wiki zone, user guide and changelog. The repository now contains only the desktop app. The removed code remains in git history.

## [2.5.3] - 2026-11-09

### Fixed

- A credit card expense can link to several payment receipts for installments or staggered payments. Expense details list the linked receipts, and ordinary expense edits preserve the receipt links during Notion sync.

## [2.5.2] - 2026-11-09

### Added

- **Alibaba Model Studio (Qwen) provider.** Chat can now spend the account's Model Studio free quota, which no provider reached before — the existing Qwen entries are hosted by Groq, Cerebras and OpenRouter and bill those services instead. Carries 20 free-quota models in the account's own text-chat priority order, led by Qwen Flash, and sits at the top of the provider picker.
- **Automatic free-quota fallback.** Alibaba grants its quota per model, so when one runs out the chat moves down the priority list instead of failing the turn. The switch holds for the rest of the turn and is saved to the thread, so later messages start on a model that still has a grant. Rate limits and other errors are untouched.

### Changed

- **Quota errors are legible.** A spent grant used to surface as `Provider error (403)`. It now names the model, explains that the quota is per model and shared across the account, and points at the next model to use.

## [2.5.1] - 2026-11-08

### Added

- **Transfer and CC Payment date filter.** Both views now have the Daily, Weekly, Monthly, Annually, and All Records tabs that Income, Expense, Alkansya, and Receivables already had, instead of being pinned to the selected month. The top date selector follows the chosen period and hides on All Records.
- **Chat expense drafts.** Draft cards recompute their required fields when Account or Category changes, covering debit, credit, installment, Pasabuy, and credit-account Pasabuy purchases.

### Changed

- **Record tables.** Removed the heading above the table on Income, Expense, Accounts, and the four workflow views — the page toolbar already names the view.
- **Collapsed sidebar.** Uniform icon buttons with the three nav groups separated by a rule, section names on hover, and the Notable Finance mark in the brand slot that swaps to the expand arrow on hover. The brand slot is now properly centred.
- **Active tab.** Takes the same surface colour as the bar beneath it, so the tab and its view read as one connected sheet.

## [2.5.0] - 2026-11-05

### Added

- **Expense → Pasabuy.** Browse Pasabuy purchases by day, week, month, year, or across all records. Filter by Pasabuyer, payment status, payment date, or receiver.
- **Pasabuy status colors.** Filter or scan rows by color. Red marks unpaid expenses, blue marks pending Pasabuy payments, violet marks both, and yellow marks installments.
- **Resizable Expense columns.** Drag column edges or resize with the keyboard.

### Changed

- **Account and category pickers.** Use arrow keys, type to select, and dismiss with Escape or an outside click.
- **Sidebar scrollbar.** Appears while scrolling and fades out when idle in both expanded and collapsed layouts.

## [2.4.0] - 2026-10-31

### Added

- **Money Lent:** Record loans from Receivables with a source account, show positive receivable amounts while deducting the loan from that account, and record full repayment to the same account or another account. Same-account repayment soft-deletes the loan; cross-account repayment converts the original record to a Transfer. Existing negative Savings records can be explicitly reclassified without changing balances.
- **Receivables Pasabuy editing:** Edit Pasabuy details without changing hidden Expense fields, select Income and Expense receivables with mouse or keyboard, and apply Bulk Pasabuy to selected Expense receivables.
- **Notifications section:** A new workspace section listing credit accounts whose statement due date is today (or tomorrow), unsettled credit transactions — Unpaid or Installment — whose expected payment date has arrived, and errors recorded by the app such as sync pull/push failures. Dismissing a reminder clears only that day's occurrence. Settings → Notifications turns the whole section on or off and controls whether tomorrow is included, the same way Chat is toggled.

### Changed

- **Record dialog:** Expense and Income records open on Details. The Details / Page content buttons are replaced by an information icon in the dialog header that highlights while page content is shown and returns to Details when clicked again.
- **Expense category filter:** Pasabuy now sits directly below "W/out Pasabuy" at the top of the list.

## [2.3.1] - 2026-10-30

### Fixed

- **Workflow view preferences:** Include the default Alkansya/Receivables view in workspace settings so All Records selection persists across launches and matches normalized defaults.

## [2.3.0] - 2026-10-30

### Added

- **All Records views:** Show every available Income, Expense, CC Transaction, Alkansya, and Receivables record without date bounds. The selected view is persisted and the global date selector is hidden while All Records is active.

## [2.2.3] - 2026-10-15

### Fixed

- **Pasabuyer Balance:** Include interest in the amount still owed, as confirmed by the owner. ₱900 + ₱90 interest over three periods with one period received now shows ₱660, rather than ₱570.
- **Windows update delivery:** Use a deterministic space-free NSIS installer filename and verify update-manifest references before upload, preventing GitHub filename rewriting from breaking updater downloads. The published v2.2.2 installer also has a checksum-identical alias matching its existing update manifest.

## [2.2.2] - 2026-10-15

### Fixed

- **Pasabuyer choices:** Load select options from the mapped Notion Expense schema instead of a hardcoded list. Refresh with reference data after sync and retain a database-scoped cache offline. Forms, quick-add, filters and bulk edit share the list; existing removed selections remain visible.
- **Expense calculated fields:** Record forms, quick-add and credit/installment tables now use the same pure formulas as local account balances. Installment amounts depend on period count, Pasabuy received amounts respect receiver/category and paid periods, and Pasabuyer balance uses principal. Keep full precision through multiplication to avoid centavo drift.
- **Expected payment date:** Treat zero period count as the default one period, matching Notion's `empty(0)`, while preserving BNPL adjustment and the blank-frequency/Date Paid rules.

## [2.2.1] - 2026-10-14

### Fixed

- **Windows packaging:** Replace the undersized packaging icon with a 256×256 PNG so the Windows installer can build. Document the minimum icon dimensions; macOS keeps its existing ICNS icon.

## [2.2.0] - 2026-10-14

### Added

- **Workflow filters:** Account filtering and search in Alkansya, Transfer, CC Payment, and Receivables. Transfer/CC Payment matches either participating account; No Account finds records without a receiving account. Visible totals and Receivables receipts follow the filtered records.

### Fixed

- **Alkansya:** Display Savings as a fixed category when creating/editing records and duplicating records; resolve the category through the existing workflow save path.

## [2.1.2] - 2026-10-14

### Fixed

- **Expense sync:** Correct the INSERT value count introduced with BNPL adjustment, which could stop a pull before new expenses or later Notion edits were applied; correct the matching hard-delete undo statement.
- **To Pay:** Allow blank description, account, category, dates, and amount in the Expense To Pay form. Preserve cleared relations and dates when pushing.
- **Sync safety:** Pause push after a failed pull so stale local snapshots cannot overwrite unreconciled Notion changes.
- **Sync feedback:** Report record-level pull/push errors instead of displaying success merely because the IPC request returned.

## [2.1.1] - 2026-10-13

### Added

- **Expenses:** Writable `BNPL adjustment` on credit-card expenses. Expected payment date adds it to the period count, stays blank when payment frequency is empty or the expense is paid, and follows Daily, Weekly, Monthly, Bi-monthly, Quarterly, Semi-annually, and Annually schedules.

### Fixed

- **HIG theme:** Native checkboxes, including Accounts “Hide zero balance,” no longer inherit liquid-glass text-field styles that painted a dark bar beside the check.
- **CC Payment:** A linked covered expense uses its installment amount with interest included (gross price divided by the period count).

## [2.1.0] - 2026-10-01

### Added

- **CC Transactions:** Replaces Unpaid CC with a complete credit-account transaction view, including Daily, Weekly, Monthly, and Annual scopes plus Payment Status filtering.
- **Pasabuy filtering:** Selecting the Pasabuy category reveals buyer and Pasabuy Payment Status filters without requiring a separate Unpaid Pasabuy view.
- **Chat reply actions:** Copilot replies provide Copy and the native macOS Share menu.
- **Branding:** New Notable Finance logo for the sidebar, favicon, Dock, Finder, and packaged application.

### Changed

- **Desktop shell:** Simplified navigation groups and top bar, with Online on the left, the date selector centered, and Last Sync/Sync on the right.
- **Dashboard:** Monthly Income, Monthly Expenses, Savings, and Monthly Total Transactions now form one four-card summary; account-position metrics remain separate.
- **Expense and Income:** Full-width view tabs, consistent filters, quieter tables, hover/focus row selection, and unified filter sizing.
- **Date selection:** Daily and Weekly use one calendar; the popup matches the selector width.
- **Settings and Sync:** Appearance settings remain intact while Theme/Interface organization and Sync maintenance wording are clearer.
- **Theme handling:** System appearance changes correctly reapply preset tokens while preserving custom fonts and colors.

### Fixed

- **Chat report totals:** Dashboard reports now match the Dashboard cards by using gross income and excluding Pasabuy pass-through expenses.
- **CC transaction styling:** Only unpaid entries receive unpaid emphasis; paid, cancelled, and installment records retain their appropriate presentation.
- **Account filters:** To Pay supports All Credit Accounts and All Debit Accounts, where debit means every non-credit account type.
- **Responsive behavior:** Narrow layouts avoid horizontal document overflow and keep the date selector and navigation usable.

## [2.0.2] - 2026-09-15

### Fixed

- **CC Payment Covered:** Pull now pages past Notion's 25-item relation cap, translates links after expenses exist, and treats covered-id lists as sets in merge so a later sync can actually apply the full Notion list. Saving a CC Payment no longer risks wiping the extra covered expenses that the API had truncated.

### Added

- **CC Payment, Alkansya, and Receivables tables:** A **Total Amount** footer summing the Amount column (excluding disabled rows).

## [2.0.1] - 2026-09-14

### Changed

- **Monitoring:** The fourth metric card is now **Savings** — the kept-aside total of Alkansya income records (Savings category) in the selected period — instead of the Needs/Wants/Savings allocation amount previously labelled "For Savings".
- **Monitoring Budget Allocation:** Row labels are **For Needs**, **For Wants**, and **For Savings**.
- **Dashboard:** The former **Sync Queue** card is now **Savings** for the selected month (Alkansya/Savings income in that month). All-time Alkansya Balance is unchanged. The real pending-sync count remains in the top bar.

### Fixed

- **Expense search toggle:** The search button now uses the same active color as the show/hide filter button (including dark theme).

### Added

- **Expense filters:** A Payment Status filter (Paid, Unpaid, Installment, Cancelled) in the expense filter row, persisted with the other expense filters.

## [2.0.0] - 2026-08-05

**No functional changes.** This release is a complete internal restructuring of the
desktop app. Every user-visible behaviour — what renders, what is written to SQLite, and
what is pushed to Notion — is unchanged by design. The major version marks the scale of
the architectural change, not a break in behaviour or data format. Existing local
databases, backups and Notion connections continue to work untouched.

Full plan and per-phase notes: [`wiki/desktop/refactor_development_plan.md`](../wiki/desktop/refactor_development_plan.md).

### Added

- **Lint gate.** ESLint with `typescript-eslint`, `eslint-plugin-react-hooks` and
  `eslint-plugin-react`. Errors block CI (`no-unused-vars`, `no-unreachable`,
  `no-dupe-class-members`, `react-hooks/rules-of-hooks`,
  `@typescript-eslint/no-floating-promises`); `exhaustive-deps`, `max-lines` and
  `complexity` run as warnings. Previously the project had no linter at all.
- **Renderer test coverage.** Component tests for the pages where domain rules meet the
  user — all 9 Expense view modes, Income view modes, Workflow sections, the optimistic
  save success/failure paths, bulk actions, mass edit, and the search toggle. The suite
  went from 217 main-process tests to **251 tests across 30 files**.
- **CI enforcement.** `.github/workflows/desktop-ci.yml` runs typecheck, lint and the unit
  suite on every push and pull request touching the app.
- **Shared record-page engine** (`renderer/src/features/records/`): `use-record-selection`,
  `use-persisted-filters`, `use-record-search`, `use-optimistic-records`,
  `use-bulk-actions` and `receipt` — each extracted from two or more existing identical
  implementations.
- **`shared/ipc-channels.ts`**: an 86-entry channel map imported by both the main-process
  registrars and the preload bridge, so a channel typo is now a compile error instead of a
  runtime "no handler registered".

### Changed

- **Pages decomposed into directories.** `expense.tsx` (1975 LOC) → `expense/` across 8
  files with a 733-line composition root; `income.tsx` 910 → 544; `workflow.tsx` 653 → 522;
  `chat.tsx` 1491 → `chat/` across 6 files; `settings-modals.tsx` 1079 → one file per
  modal; `fab/index.tsx` 741 → 5 files. Expense view-mode selection moved from a 4-deep
  ternary chain to a table-config lookup.
- **Triplicated record workflow unified.** Filter persistence, fuzzy search, row selection,
  optimistic save, bulk actions and receipt construction had three to four independent
  copies across Income, Expense and Workflow. They now share one implementation each.
  Deliberate per-page differences are parameterised rather than unified — Income and
  Workflow simply do not pass `onPrint`/`onCover`, so those actions stay Expense-only.
- **IPC surface split.** `registerIpc()` (654 LOC, ~80 handlers) became six per-domain
  registrars behind a 22-line composition root. Channel strings and handler bodies are
  byte-identical to the originals.
- **Domain types deduplicated.** The 8 enums defined in both `shared/finance.types.ts` and
  `renderer/src/types/finance.ts` now re-export from the shared file. All 8 `as never`
  casts at the IPC boundary were replaced with correctly typed calls.
- **Stylesheet scoped.** The 11,030-line single `globals.css` became a 108-line `@import`
  list over `base/`, `layout/`, `components/` and `pages/`, plus 11 component-local CSS
  Modules. 2,738 lines of byte-identical duplicate CSS left behind by a past redesign were
  removed.

### Fixed

- **Dead code shipping in `income.tsx`**: `handleIncomeViewModeChange` was declared four
  times, three of them unreachable copies pasted into unrelated function bodies by a
  botched find/replace. It compiled, so nothing caught it. The lint gate now would.
- **Search toggle left a stale query.** The `view.search` keyboard shortcut toggled search
  without clearing the query while the toolbar button cleared it, so closing search via
  the keyboard left a query that silently re-applied on reopen. Both paths now clear.
  (The one intentional behaviour change in this release, made with explicit approval and
  pinned by a regression test.)
- **Unstyled sidebar badge.** `layout/index.tsx` referenced a CSS Module class the module
  never defined, so the nav badge rendered with `class="undefined"`.
- **Silently dead style rules.** 31 global rules referencing now-hashed CSS Module classes,
  and five `@keyframes` animations whose names no longer resolved, were restored.
- **Flaky e2e suite.** Two real bugs, not test noise: the dev seed script never set
  `notion_page_id`, so every account picker (which filters to Notion-synced rows) hid the
  seeded data; and a hardcoded date in the shortcut spec aged out of the Expense page's
  default current-month view.
- **e2e selectors broken by the CSS Modules migration.** Hashing `nav__item`, `nav__title`,
  `topbar` and `filter-dropdown*` into modules made every literal `.nav__item`-style
  Playwright selector match nothing — 20 of 34 specs failed. Caught during release
  verification, because the CSS phase was signed off on typecheck + lint + unit tests +
  build without ever running the e2e gate. The app itself was never affected: the hashed
  class is applied consistently in both the stylesheet and the markup. Fixed in the specs
  only. Suite is back to **34/34**.

### Known limitations

- `expense/index.tsx` (733), `monitoring.tsx` (712), `history.tsx` (700) and
  `chat/index.tsx` (611) remain above the plan's 400/500 LOC targets. What is left in each
  is page orchestration with a 20+ identifier dependency surface; extracting it would
  produce hooks with 20-field config objects — worse to read than the linear composition
  that exists now. `monitoring.tsx` and `history.tsx` were never in the phase scope.
- The Unpaid Pasabuy footer still emits 9 cells against 8 headers. Reproduced verbatim
  during the refactor and ticketed separately, per the behaviour-preserving rule.

## [1.2.0] - 2026-08-01

### Added
- Design presets: six selectable UI themes — Default (clean & familiar), HIG
  (liquid glass), Material (Material You), Atlas (enterprise structured), Carbon
  (enterprise precise) and Fluent (modern Windows) — each with its own surfaces,
  radii, blur and motion treatment, picked from preset cards in Theme settings
- Backup & Restore in Settings: export a consistent SQLite snapshot of all local
  data (incomes, expenses, accounts, budgets, chat history) to a single file, and
  import it back. Works offline — no Notion connection required. Chat API keys
  stay in the OS keychain and are never exported
- Backup files are stamped with app version, export time, and record counts;
  imports from a newer app version are refused until the app is updated
- Online state badge in the TopBar (green Online / red Offline), same treatment
  as the offline indicator
- Chat: dynamic display-only greeting in the empty state — time-of-day greeting
  plus the user's first name and a daily rotating finance prompt line
- Chat: AI can now answer year-level questions ("total expense for 2026") via a
  new year parameter on queryIncomes/queryExpenses (expands to the full year range)
- Chat: "financial insight / insights / monthly highlights" phrases route to the
  Monitoring summary skill; "insight" added to the ask-data vocabulary
- Chat: data digest memory — headline totals from read tools are stored with each
  assistant turn and replayed on the next few turns, so follow-ups like "what
  about June?" have grounding without replaying raw tool transcripts
- Chat: richer system prompt — app overview (local-first, Notion mirror), money
  formulas (total expense = amount + interest, net income, available budget),
  date/period guidance, and a note that practical personal-finance tips are welcome
- Topic guard lexicon: "tipid tips" / generic finance tips no longer blocked;
  added common Taglish finance words (pera, gastos, kita, utang, sahod, ipon, …)
  and food/groceries/restaurant spending terms

### Fixed
- Form modals could not be scrolled with a mouse wheel or trackpad; only dragging
  the scrollbar worked, which disguised this as a layout problem. Both faces of
  the flippable modal share a single grid cell, and while `backface-visibility:
  hidden` stops the away-facing face from being painted, Chromium still routed
  wheel/scroll hit-testing to it — and because that face's body is not
  scrollable, the gesture was swallowed. The away-facing face is now removed
  from hit-testing, so every overflowing form modal scrolls normally
- Accounts table rows were not clickable (table view) — recordIds were missing,
  so row clicks never opened the account detail modal
- Expense page crash "Expense failed to render text.trim is not a function" when
  a Notion page contained a callout — the callout regex replace callback bound
  the numeric offset to the text variable; now bound to the actual capture group
- CC Transaction / Pasabuy sections no longer hide while any of their fields still
  has content after switching to a non-CC account / non-Pasabuy category; they
  hide again only once every related field is cleared
- Topic guard now allows "give me a random tipid tips" and similar generic
  personal-finance advice questions

### Changed
- Color picker: larger preview swatch, explicit open and disabled states, a
  dropdown caret, and a raised z-index so the panel renders above modals
- App version bumped to 1.2.0

## [1.1.1] - 2026-07-30

### Added
- Page Content panel: edit a record's Notion page body as Markdown with live preview,
  local-first save, and push-to-Notion on next sync
- Cover Expense → Bulk CC Payment workflow in expense page

### Changed
- Page Content button layout: buttons downsized, pushed to bottom of modal,
  status bar collapsed to a single compact row
- App icon updated to new logo (1024×1024, resized from 1250×1250 source)
- Favicon added to renderer HTML

### Fixed
- Unsigned macOS auto-update no longer shows error toast — gracefully falls back
  to a manual download link pointing to the latest GitHub Release
- `EventChannel` type missing `updater:manual-download` — channel is now recognized
  across preload, settings, and main process
- `form-modals.tsx` missing `onInfo` prop and `Info` import — page content button
  now renders correctly on record modals
- `updater/index.ts` referencing `autoUpdater.availableVersion` which does not exist
  on `electron-updater` v6 — replaced with locally cached version from `update-available` event
- `remark-gfm` / `rehype-raw` not declared as dependencies — properly added to package.json
- Product name changed from `Notable Finance` to `Notable-Finance` (hyphenated) to
  match expected artifact naming in electron-builder outputs

## [1.1.0] - 2026-07-29

### Added
- Database migration 0009: adds `payload` column to `activity_log` for full record payloads in history
- History page: record detail modals with read-only form views and old→new diff display for unsynced and synced items
- Push/Cancel Unsynced bulk actions in History page for managing pending changes directly from history
- Pending edit system (`pending-edit.ts`) for History→page auto-open edit modal navigation
- Sync conflict display now distinguishes null (∅ empty) vs `""` blank vs literal values
- Server-side FK resolution for conflict modal (account/category UUIDs → display names)
- Source account excluded from Transfer account dropdown
- Transfer record name prefill ("Transfer") and auto-negated grossIncome
- CC Payment record name prefill ("CC Payment —")
- Receipt font independently configurable via `receiptFont` in UiFontSettings (default "Instrument Serif")
- Expense form validation: Account & Category required with red * and shake animation
- Position-based → ID-based (UUID) refactor across data-table, income, expense, workflow, accounts pages
- Cover the expense feature: mass linking of CC expenses to CC Payment receipts via CoverExpensesModal
- Unpaid Pasabuy view: Account column added between Name and Pasabuyer Balance
- Bulk toolbar repositioned to prevent overlap with side nav
- CoverExpensesModal UI refinement: custom radio indicators, tighter rows, + New ghost button
- "Mass Edit" → "Bulk Edit" rename across expense and income pages
- Bulk Edit modal preset quick-action buttons: Bulk CC Pay and Bulk Pasabuy
- Toast notification system replacing inline save notices across expense, income, history, and finance-workspace pages
- Sync success/failure toasts in finance-workspace (push, pull, full sync)
- `receiptFont` CSS variable (`--font-receipt`) applied on receipt div
- `ItemDetail` IPC handler for full record payload retrieval

### Changed
- Sync conflict `fmt()` shows null→(∅ empty), ""→("" blank), and literal values
- Account balance computation uses raw sums with single final rounding to prevent ±0.01 drift
- `transactionAmount()` removes intermediate rounding for correctness
- Filter state fully reset when switching Daily/Weekly/Monthly view mode (expense + income)
- `selectedIds`/`disabledIds` changed from `Set<number>` to `Set<string>` (UUIDs)
- Position-based row lookups replaced with ID-based `.find()` / `.filter()` throughout
- Bulk toolbar centering changed to `margin: 0 auto; width: fit-content`

## [1.0.0] - 2026-07-27

Initial desktop release — a local-first Electron app that mirrors the web app's finance
workspace, works fully offline, and syncs bidirectionally with Notion.

### Architecture

- **Local-first:** all data lives in a local SQLite database (`better-sqlite3` + Drizzle ORM).
  Reads are instant; writes are committed locally first, then synced to Notion in the background.
- **Nine finance sections:** Dashboard, Accounts, Income, Expense, Monthly Monitoring,
  Transfer, Credit Card Payment, Alkansya, and Receivables — matching the web app's view
  semantics.
- **Bidirectional Notion sync:** pull (initial + incremental via `last_edited_time` cursor),
  push (dirty records only, writable fields, ~3 req/s throttle with 429 backoff), and
  three-way merge with per-field conflict resolution.
- **Renderer ported from the web app** (React 19, TanStack Query, Recharts) over an IPC-backed
  `api-client` with the same interface as the web's HTTP client.

### Added — Core

- **Full finance UI** with workspace shell (Sidebar + TopBar), date-range selector, view modes,
  light/dark theme, toasts, error boundaries, and quick-action FAB.
- **Dashboard** with charts, trends, and breakdowns matching the web app.
- **Accounts** card and table views with Current Balance, Available Limit, Total Cash
  Inflow/Outflow, Total Pasabuy, and Total CC/Debt/Transfer computations — all matching the
  Notion formulas exactly.
- **Income and Expense** pages with full CRUD, view filtering (Daily/Weekly/Annual),
  Unpaid Pasabuy / To pay / To buy / Installments / Unpaid CC expense views.
- **Workflow pages:** Transfer, Credit Card Payment, Alkansya, Receivables.
- **Monthly Monitoring** with mode views.
- **Settings** with theme customization and FAB toggle.
- **Multi-window** with cross-window event fan-out.

### Added — Sync

- **Notion connect onboarding:** bring-your-own integration token, validated then encrypted
  with `safeStorage` (OS keychain), database discovery + mapping, schema-drift verification.
- **Pull:** initial + incremental (`last_edited_time` cursor in `sync_meta`); reference caches
  (accounts/categories) refresh on pull; Notion relation IDs translated to local IDs.
- **Push:** dirty records only (writable fields), local→Notion relation translation,
  idempotent updates, ~3 req/s throttle with 429 backoff.
- **Three-way merge (base/local/remote):** disjoint edits auto-merge, same-field overlaps
  become conflicts with per-field and bulk resolve (keep-mine / keep-Notion).
- **Sync Actions:** Pull / Push / Full buttons replace the old Commit Queue. The top-header
  Sync button runs full sync.
- **Auto-sync:** configurable interval with manual trigger.
- **Crash-durable mutation queue.**

### Added — History & Conflicts

- **History section** (sidebar, System group) surfaces the local-first sync journal:
  - **Unsynced Items:** local changes not yet on Notion (dirty/conflict), including
    soft-deleted records, tagged Created / Updated / Deleted with Conflict badge.
  - **Recently Synced:** sortable table showing the last two sync passes with direction
    (Notion DB → App / App → Notion DB).
  - Backed by a durable `activity_log` table (capped to 1000 rows).
- **Sync sidebar conflict badge:** live red number on the Sync nav item, seeds from
  `sync.status().conflictCount`, updates on every `sync:status` broadcast.

### Added — Bulk Operations

- **Mass edit:** select multiple Income/Expense rows, open a bulk edit modal, apply the
  same field patch to all selected rows.
- **Notion page icons on push:** every create/update sets a native page icon (arrow up/down,
  credit card, delivery truck) so rows are visually typed in Notion.

### Added — Desktop-only

- **QR Code offline cache:** QR image bytes are downloaded and cached as a `data:` URI during
  pull (Notion signed URLs expire in ~1h). Already-cached QRs are skipped on re-pull.
- **Apple Intelligence Chat:** read-only Apple Foundation Models helper (`fm-proxy`) for Mac
  users with Apple Intelligence enabled.
- **Keyboard shortcuts** across all sections.

### Fixed

- **Account & expense computations** now match Notion formulas exactly:
  - Current Balance = `ΣGrossIncome − (ΣExpenseAmount + ΣInterest) + ΣPasabuyReceived + ΣTransactionAmount`
  - Available Limit, Pasabuyer Balance, Payment/Purchase Made for credit accounts.
- **Notion archive/trash** no longer sticks records as Unsynced — soft-deletes are marked
  clean and push no longer loops on archived blocks.
- **Pull restored** for Notion-Version `2026-03-11` (data-sources API replaces deprecated
  `/v1/databases/.../query` path).
- **QR Code property name** fixed ("Qr Code" vs old "QR Code" — the old name never matched).

### Security

- Notion token is never written to SQLite, never logged, and never returned to the renderer.
- Every window runs with `contextIsolation`, `sandbox`, and `nodeIntegration: false`; all
  validation happens in the main process.
- OS keychain (`safeStorage`) for token encryption.

### Platform Notes

- **macOS:** unsigned build — right-click → Open once to pass Gatekeeper. Universal binary
  (Apple Silicon + Intel).
- **Windows:** NSIS installer, auto-update works fully (silent installer).
- **Linux:** AppImage, works if launched from a writable location.

### Auto-Update

Built-in auto-update via GitHub Releases (`electron-updater`). Checks on startup (~3s delay)
and manual "Check for Updates" in Settings → Updates.

## [0.1.0] - 2026-07-21

Internal development milestone (not publicly released).

[1.1.1]: https://github.com/work-w-chrstnrpj/Notable_Finance/releases/tag/v1.1.1
[1.1.0]: https://github.com/work-w-chrstnrpj/Notable_Finance/releases/tag/v1.1.0
[1.0.0]: https://github.com/work-w-chrstnrpj/Notable_Finance/releases/tag/v1.0.0
[0.1.0]: https://example.com/notable-finance/releases/tag/v0.1.0
