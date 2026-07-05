# Project Overview

> Last updated: 2026-07-05

API test console for budgeter-backend. Four pages exercising the full REST surface:
Expense/Income CRUD with Spring `Pageable` pagination and sorting, multipart file imports,
and the net-worth aggregate view.

## Tech Stack

- **SvelteKit 2** (Svelte 5 runes mode, forced project-wide) — SPA-style, adapter-auto
- **Tailwind CSS 4** (`@theme` tokens in `src/routes/layout.css`) + forms/typography plugins
- **TypeScript** throughout; **Vitest 4** (node + Playwright browser projects)
- **Vite dev proxy**: `/api` and `/actuator` → `http://localhost:8080` (no CORS config needed)

## File Structure

```
src/
├── lib/
│   ├── api/
│   │   ├── types.ts        # DTOs + enums mirroring backend (keep in sync with backend docs)
│   │   ├── client.ts       # fetch wrapper, ApiError, expenseApi/incomeApi CRUD factory,
│   │   │                   # importFile, getNetWorth, getHealth
│   │   └── client.test.ts
│   ├── components/
│   │   ├── TransactionPage.svelte   # generic CRUD page (table + pagination + sort + form)
│   │   ├── ErrorStrip.svelte        # inline error display incl. backend error body
│   │   └── HealthDot.svelte         # polls /actuator/health every 10 s
│   ├── format.ts           # money/date/enum-label formatting
│   └── format.test.ts
└── routes/
    ├── +layout.svelte      # header nav + health dot + footer
    ├── layout.css          # Monobase design tokens + Tailwind theme
    ├── +page.ts            # / → redirect to /expenses
    ├── expenses/+page.svelte   # TransactionPage with ExpenseCategory + expenseApi
    ├── income/+page.svelte     # TransactionPage with IncomeCategory + incomeApi
    ├── import/+page.svelte     # three upload cards (trading212/traderepublic/finanzguru)
    └── net-worth/+page.svelte  # total, breakdowns, positions table
```

## Key Decisions

- **Generic `TransactionPage`** — expense and income APIs are identical except for the
  category enum, so one generic component (Svelte `generics` attribute) serves both routes.
- **Errors shown inline** — `ErrorStrip` renders the actual backend error JSON
  (status/message/path/timestamp), since the point of this app is testing the API.
- **Enums hardcoded** in `types.ts` rather than fetched from OpenAPI; update manually when
  the backend domain model changes.
- **No svelte.config.js** — kit options (adapter, runes) are passed to the `sveltekit()`
  plugin in `vite.config.ts` (sv CLI 0.16 scaffold style).

## Commands

See README.md. Backend must be running (`mvn spring-boot:run` + dockerized PostgreSQL in
budgeter-backend) for the app to show data; without it every page shows an inline error and
the health dot goes red.
