# budgeter-frontend

Frontend for [budgeter-backend](../budgeter-backend) — an API test console for the personal
finance REST API. SvelteKit + Tailwind CSS 4 + TypeScript, styled in the Monobase design
language (ink-on-paper, Space Mono, hairline borders).

## Pages

| Route        | Purpose                                                                 |
| ------------ | ----------------------------------------------------------------------- |
| `/expenses`  | Expense CRUD — paginated sortable table + inline create/edit form       |
| `/income`    | Income CRUD — same as expenses with income categories                   |
| `/import`    | Upload brokerage/bank exports (Trading 212, Trade Republic, Finanzguru) |
| `/net-worth` | Portfolio value, breakdowns by brokerage/asset type, positions table    |

## Development

Requires the backend running on `localhost:8080` (see budgeter-backend README).
The Vite dev server proxies `/api` and `/actuator` there — no CORS setup needed.

```bash
npm install
npm run dev        # http://localhost:5173
```

## Commands

```bash
npm run dev        # Dev server with proxy to localhost:8080
npm run build      # Production build
npm run test       # Vitest (node + browser projects)
npm run lint       # Prettier check + ESLint
npm run format     # Prettier write
npm run check      # svelte-check
```
