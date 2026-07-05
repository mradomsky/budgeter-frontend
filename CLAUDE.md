# budgeter-frontend — Claude Code Context

## Project Context

API test console for budgeter-backend (Spring Boot REST API on `localhost:8080`).
SvelteKit (Svelte 5 runes) + Tailwind CSS 4 + TypeScript. Monobase design language borrowed
from radomskyi.com: ink-on-paper monochrome, Space Mono display type, hairline borders,
terminal-green accent used sparingly.

See [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) for structure and architecture.

## Coding Style

### Formatting (Prettier-enforced)

- Tabs, single quotes, no trailing commas, print width 100
- Run `npm run format` before committing

### Svelte / TypeScript

- Svelte 5 runes mode is forced project-wide (`vite.config.ts` compilerOptions)
- TypeScript everywhere; DTOs in `src/lib/api/types.ts` mirror backend schemas —
  keep in sync with budgeter-backend `docs/API.md` and `docs/DOMAIN_MODEL.md`
- API calls only through `src/lib/api/client.ts` (throws `ApiError` with backend error body)
- Relative URLs only (`/api/...`, `/actuator/...`) — Vite dev proxy forwards to `localhost:8080`
- Kit config lives inside the `sveltekit()` plugin options in `vite.config.ts` (no svelte.config.js)

### CSS

- Design tokens in `src/routes/layout.css` (`:root` vars + Tailwind `@theme` mapping)
- Use semantic utility names: `text-ink`, `bg-paper`, `border-hairline`, `text-muted`, `bg-surface`
- `.label` class = Monobase section label (mono, uppercase, wide tracking)

### Testing

- Vitest, `requireAssertions: true`
- Browser/component tests → `*.svelte.{test,spec}.ts` (Playwright chromium project)
- Pure logic → `*.{test,spec}.ts` (Node project)

## Quick Commands

```bash
npm run dev      # Dev server (backend must run on :8080)
npm run test     # All tests
npm run lint     # Prettier check + ESLint
npm run check    # svelte-check
```
