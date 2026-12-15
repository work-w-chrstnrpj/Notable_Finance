# Desktop Development Plan

Phased plan for **Notable Finance App**. Target: a working offline-first daily driver within ~1 week, layering sync on top so a usable app exists early.

Legend: `Not Started` · `In Progress` · `Done` · `Blocked`.

## Sequencing principle

Build a fully usable **offline** app first (Phases 0–1), then add sync in increasing capability (Phases 2–4), then package (Phase 5). You get value early and never block on the hardest part (reconcile).

## UI/UX redesign — branch implementation

Status: **Done** (shipped in v2.1.0/v2.2.0: simplified top bar, unified navigation groups, four-card summary dashboard, full-width expense/income view tabs, unified date picker, and branding).

See [UI/UX redesign](ui-ux-redesign.md) for the agreed scope, preserved settings, CC Transaction behavior, compatibility rules and acceptance checklist. This work is separate from Phase 8 Chat investigation; existing Phase 8 plans remain unchanged.

## Phases

### Phase 0 — Scaffold & shared logic (foundations)
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 0.1 | pnpm workspace; `notable-finance-app` with electron-vite (main/preload/renderer) | App window boots with HMR | Done |
| 0.2 | better-sqlite3 + drizzle wired; migrations run on start | Empty DB created in userData | Done |
| 0.3 | Copy domain/types/mapping/reporting from web into `src/main/domain` + `src/shared` | Unit tests for derivations pass | Done |
| 0.4 | contextBridge preload + IPC skeleton | Renderer calls a no-op `window.api` channel | Done |

### Phase 1 — Offline app (fully usable, no sync)
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 1.1 | SQLite schema for all resources + sync columns | Schema matches [`local-data-schema.md`](local-data-schema.md) | Done |
| 1.2 | Local CRUD for incomes/expenses/scheduler (instant write, `dirty`) | Create/edit/soft-delete works offline | Done |
| 1.3 | Derived values (balances, budgets, net, monthly) computed from SQLite | Numbers match golden tests; update on edit | Done |
| 1.4 | Ported renderer pages (Dashboard, Accounts, Income, Expense, Monitoring, Transfer, CC Payment, Alkansya, Receivables) | Sections render from local data | Done |
| 1.5 | Multi-window; changes reflect across windows | Two windows stay consistent | Done |

### Phase 2 — Onboarding + Push
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 2.1 | Notion Connect: token via safeStorage; discover + map databases | Token stored in keychain, never in renderer | Done |
| 2.2 | Schema verification (drift report) | Verify passes on the mapped workspace | Done |
| 2.3 | Push: create/update/soft-delete to Notion (writable fields only) | Dirty records reach Notion; ids stored; idempotent | Done |

### Phase 3 — Pull
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 3.1 | Initial pull populates SQLite | Local store matches Notion after onboarding | Done |
| 3.2 | Incremental pull via cursor since `last_pull_cursor` | Only changed pages fetched; cursor persists | Done |
| 3.3 | Reference cache (accounts/categories) refresh on pull | Selectors reflect Notion | Done |

### Phase 4 — Reconcile + Conflict
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 4.1 | Three-way merge (base/local/remote); auto-merge disjoint fields | Scenario matrix tests pass | Done |
| 4.2 | Conflict detection + log + resolver UI (prompt) | Same-field conflict prompts and resolves | Done |
| 4.3 | Sync modes (manual + interval push/pull); status indicator; badges | Status/badges per [`offline-and-state-model.md`](offline-and-state-model.md) | Done |
| 4.4 | Mutation queue durability + rate-limit backoff | Crash/429 simulations pass | Done |

### Phase 5 — Package
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 5.1 | electron-builder for mac/linux/windows; native rebuild | Installers produced; app runs unsigned | Done |
| 5.2 | Playwright + Electron e2e for core flows | E2E suite green | Done |
| 5.3 | CHANGELOG + versioning | v0.1.0 tagged | Done¹ |

¹ CHANGELOG + version 0.1.0 done; the `v0.1.0` git tag is deferred to the commit/release step.

### Phase 6 — Chat agent (Finance Copilot)

Design: [`chat-agent-design.md`](chat-agent-design.md) · skills/overlays: [`chat-skills-and-overlays.md`](chat-skills-and-overlays.md).

Locked: **Hybrid providers (C)**; confirm-before-write; no finance delete via chat; clarify missing fields; expense profiles + workflows. Chat **Settings-togglable**; Configure AI with **Name + API Key** (many keys). **Chat mode**: side nav = history, **Go Back to Main** to finance UI; deletable chat history.

| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 6.0 | Design freeze (Chat mode nav, Name/API Key, skills incl. monitoring-summary + rebudget, overlays) | Design + skills/overlays docs reviewed; freeze checklist in chat-agent-design.md | **Done** (2026-07-24) |
| 6.1 | Chat mode (history side nav + Go Back to Main) + Enable Chat + Configure AI (Name + API Key) + history CRUD + read-only send | Mode switch; named keys; New/delete chat; Q&A; no finance writes yet | **Done** (2026-07-24) |
| 6.2 | Read tools (summaries, queries with expense viewMode, budget status) + **`monitoring-summary`** + **`rebudget`** (no writes) | Month/year monitoring answers; rebudget plan table only | **Done** (2026-07-24) |
| 6.3 | Propose create/update: income, expense profiles (base/CC/Pasabuy), **all workflows** (Transfer, CC Payment, Alkansya, Receivables); confirm; clarify; refuse finance-delete | Approve writes dirty rows; incomplete prompts ask for fields; Cancel no-ops; delete refused | **Done** (2026-07-24) |
| 6.4 | Persona overlays + slash modes (`/default`, `/roast`, `/cheer`, `/strict`, `/quiet`) | Tone changes; budget/dating/income heuristics work | **Done** (2026-07-24) |
| 6.5 | Apple Intelligence read-only adapter (macOS stretch) | Bundled `fm-proxy` / Foundation Models; real compatibility probe | **Done** (2026-07-24; real FM bridge) |
| 6.6 | Hardening: allowlist tests, confirm/clarify gates, profile field tests, docs (IPC/security/testing) | Tests green; contracts updated | **Done** (2026-07-24) |

### Phase 7 — Maintenance & hardening (v1.2.0)
| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 7.1 | Bugfixes: Accounts table row click (`recordIds`), Notion callout render crash (regex callback arity), CC/Pasabuy sections keep-visible-while-fields-filled | Row click opens detail; expense renders with callouts; sections hide only after fields cleared | Done |
| 7.2 | Local backup & restore (`backup:export/inspect/import` + Settings panel); offline-capable single-file SQLite snapshot; version guard | Export/import roundtrip test green; newer-version imports refused | Done |
| 7.3 | Online state badge (green Online / red Offline) | Both states visible in TopBar | Done |
| 7.4 | Chat improvements: topic-guard lexicon (tipid tips + Taglish terms), year-level queries (`year` param), financial-insight routing, data-digest memory across turns, richer system prompt (formulas/app context/date), dynamic empty-state greeting | Guard/lexicon tests green; follow-up turns carry digested data | Done |
| 7.5 | Fix fresh-install migration crash — 0011 had two statements in one chunk (better-sqlite3 rejects multi-statement prepare) | Fresh DB migrates through 0011 (verified under Electron-node vitest) | Done |

### Phase 8 — Chat agentic investigator (local + Notion tools)

Design: [`chat-diagnostic-copilot.md`](chat-diagnostic-copilot.md). Does **not** reopen Phase 6 freeze. Goal: BYOK Chat runs a real tool loop (plan → tools → observe → repeat), not a bigger system prompt. Apple remains gather-and-summarize. **Code must extend the v2.0.0 tree** (see that doc’s Implementation constraints); a working feature in a parallel architecture is not acceptable.

| # | Work item | Acceptance | Status |
| --- | --- | --- | --- |
| 8.0 | Lock agent loop + primitives **and** “extend current desktop tree” constraints | Decisions + implementation constraints in chat-diagnostic-copilot.md | **Not Started** |
| 8.1 | Orchestrator agent mode: 16–24 rounds, progress UI, truncated-tool hints | BYOK can investigate across many rounds; encoding stays at 4 | **Not Started** |
| 8.2 | Knowledge tools + local aggregates (`explainAccountBalance`, `sum*`, `findRecord`) | Agent can explain a local balance without listing all expenses | **Not Started** |
| 8.3 | Notion primitives + `diffRelationSets` | Tools can name Home Wallet Food ₱27 exception (CI mock) | **Not Started** |
| 8.4 | Confirm-gated Notion relation retouch | Approve rewrites the same relation; Cancel no-ops; no finance delete | **Not Started** |
| 8.5 | Router: mismatch → agent mode; `/agent`; prompt “use tools, don’t guess” | Home Wallet phrasing enters the long loop; Apple tells user to use an API key | **Not Started** |
| 8.6 | Vitest mocks + formula wiki correction | Suites green; Current Balance docs match live Notion | **Not Started** |

## Milestone summary

- **M1 (offline app):** Phases 0–1 — usable offline, real-time balances.
- **M2 (backup sync):** Phases 2–3 — push + pull working (one-directional feel).
- **M3 (full sync):** Phase 4 — bidirectional reconcile + conflict resolver.
- **M4 (shippable):** Phase 5 — packaged for all three OSes.
- **M5 (chat copilot):** Phase 6 — confirm-gated NL Q&A and create/edit over local data.
- **M6 (chat investigator):** Phase 8 — BYOK agent loop with local + Notion primitives (not prompt stuffing).

## Out of scope (this cycle)

Code-signing/notarization, shared-package extraction, webhook-driven realtime pull. Auto-update infrastructure via GitHub Releases is implemented and active (see [`packaging-and-release.md`](packaging-and-release.md)). See also [`shared-core-and-monorepo.md`](shared-core-and-monorepo.md).

Phase 6 also excludes: auto-commit writes, chat-driven **finance** delete, Apple-backed write tool loops, MCP-as-required-runtime, and RAG-over-SQLite as the primary retrieval path (see design doc). Incomplete create/edit prompts must clarify required fields (including CC/Pasabuy/workflow fields) rather than inventing them. **Chat conversation** delete (thread / all history) is allowed and required.

Phase 8 still excludes: a generic Notion path/body tool, sending the Notion token or raw DB to the model provider, dumping thousands of expenses into the prompt, treating Apple Intelligence as a multi-round investigator, and silent relation repair without a confirm card.

## Money Lent — desktop follow-up (2026-10-30)

| Work item | Acceptance | Status |
| --- | --- | --- |
| Money Lent entry and Receivables display | Existing Income/category storage; signed deduction with positive rows/totals/receipts; excluded from normal income | Implemented; automated checks passed (owner acceptance pending) |
| Full repayment and explicit Savings reclassification | Same-account soft deletion, cross-account in-place Transfer, atomic validation/journal, balance-preserving reclassification | Implemented; three isolated Electron journeys passed |
| Live workspace acceptance | Create/sync Money Lent reference category and confirm live Notion round trip | Manual acceptance pending |

Details and verification: [Money Lent](money-lent.md). Full repayments only; no web implementation changes.

## Receivables Pasabuy editing — desktop follow-up (2026-10-30)

| Work item | Acceptance | Status |
| --- | --- | --- |
| Focused Pasabuy receivable editor | Description and shared Pasabuy controls only; sparse update of original Expense; stays in Receivables | Implemented; component and Electron checks passed |
| Mixed-resource selection repair | Row/header/keyboard selection includes Expenses; checkbox keys do not open details; totals/receipt exclusions consistent | Implemented; component and Electron checks passed |
| Expense view actions (expense-views/02) | View-aware New Expense defaults (Daily today, CC credit accounts, first credit account in CC/Installments/Pasabuy, Pasabuy category, Installment status); Cover limited to one shared credit account, explains refusals, pre-fills the summed installment and is offered in To Pay; Bulk CC Pay / Bulk Pasabuy explain refusals | Implemented; component and Electron checks |
| Bulk Pasabuy | Offered for all-Pasabuy Expense selections only; existing preset and Pasabuy field catalog; partial retries target only failed Expense IDs | Implemented; component and Electron checks passed |

No database/IPC/schema change. Web app unchanged. Live Notion acceptance and owner review remain pending.

### Money Lent usability fixes (2026-10-30)

Receivables New Record now includes auxiliary Money Lent in Categories and switches to lending fields when chosen; normal Income still excludes it. Repayment explicitly chooses Same account or Transfer to another account, keeps the original account as read-only Source Account, requires a distinct Transfer Account, and previews the direction before **Convert to Transfer**. Source-account and signed-amount settlement rules are unchanged. Regression coverage includes the previously missed category-picker entry path.

## Notifications and record information toggle — v2.4.0 (2026-10-31)

| Work item | Acceptance | Status |
| --- | --- | --- |
| Notifications section | Today/tomorrow credit-account and unsettled-credit reminders; recorded app/sync errors; persistent per-occurrence dismissal | Implemented; unit tests and isolated Electron smoke checks passed |
| Notification preferences | Hide/restore the section and optionally include tomorrow; persist across reloads | Implemented; isolated Electron smoke checks passed |
| Record information toggle | Income/Expense dialogs open on Details; header information icon toggles page content | Implemented; component and isolated Electron smoke checks passed |
| Release verification | Desktop lint, typecheck, unit/component tests, build, and Electron regression suite | Passed: 396 tests, 7 skipped; all 47 Electron tests; lint 0 errors (105 warnings) |

See [release verification](desktop-testing-strategy.md#v240-release-verification-2026-10-31). Live Notion and owner acceptance remain separate and pending.

## Expense controls and chat drafts (2026-11-05)

| Work item | Acceptance | Status |
| --- | --- | --- |
| Pasabuy Expense view | All purchase dates, Pasabuy columns and combined filters | Implemented and verified in Electron |
| Expense column sizing and icon dropdowns | Drag and keyboard resize, keyboard selection, and dismissal | Implemented and verified in Electron |
| Chat expense draft profiles | Required fields recompute for debit, credit, Pasabuy, and credit Pasabuy | Implemented and verified with validator and renderer tests |

See [Expense controls](ui-ux-redesign.md#pasabuy-and-record-table-controls) and [chat expense profiles](chat-agent-design.md#expense-conditional-field-profiles-write).
