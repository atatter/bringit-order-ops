# Validation evidence

Representative run of the baseline validation loop, captured against
the post-012 baseline.

- **Date (UTC):** 2026-05-27T22:37:44Z
- **Bun:** 1.3.10
- **Next.js:** 16.2.6
- **Node-compatible runtime:** Bun (scripts use `bun --bun next …`)

All commands run from `demo-projects/orderops-admin/`.

## `bun install`

```text
$ bun install
bun install v1.3.10 (30e609e0)

Checked 632 installs across 687 packages (no changes) [63.00ms]
```

## `bun run lint`

```text
$ bun run lint
$ eslint .
```

(No output. Zero ESLint findings against
`eslint-config-next/core-web-vitals`.)

## `bun run typecheck`

```text
$ bun run typecheck
$ tsc --noEmit
```

(No output. Zero TypeScript errors.)

## `bun test`

```text
$ bun test
bun test v1.3.10 (30e609e0)

 30 pass
 0 fail
 101 expect() calls
Ran 30 tests across 5 files. [64.00ms]
```

Tests covered:

- `src/lib/__tests__/smoke.test.ts` — scaffold sanity check.
- `src/db/__tests__/seed.test.ts` — seed shape, status coverage,
  cascade delete, demo email/URL domains.
- `src/features/orders/__tests__/money.test.ts` — decimal parsing
  and integer-cent storage.
- `src/features/orders/__tests__/service.test.ts` — create/edit/
  delete behaviour, paid-delete blocking, audit creation, reference
  conflicts.
- `src/integrations/paymentshub/__tests__/paymentshub.test.ts` —
  read-only client, projection round-trip, no write methods exposed.

## `bun run build`

```text
$ bun run build
$ bun --bun next build
   ▲ Next.js 16.2.6 (Turbopack)

   Creating an optimized production build ...
✓ Compiled successfully in 1675ms
   Running TypeScript ...
   Finished TypeScript in 1613ms
   Collecting page data using 7 workers ...
   Generating static pages using 7 workers (0/4) ...
✓ Generating static pages using 7 workers (4/4) in 162ms
   Finalizing page optimization ...

Route (app)
┌ ○ /
├ ○ /_not-found
├ ƒ /orders
└ ƒ /orders/[orderId]


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

Routes:

- `/` — static; redirects to `/orders`.
- `/_not-found` — static; default Next.js not-found surface.
- `/orders` — dynamic (server-rendered with URL filters).
- `/orders/[orderId]` — dynamic (server-rendered detail page).
