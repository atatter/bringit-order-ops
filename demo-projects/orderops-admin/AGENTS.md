# Agent Orientation

This file is the canonical project-level briefing for any coding agent
working on OrderOps Admin. `CLAUDE.md` defers to it. Read this once per
task, then load only the scoped docs the work actually needs.

## What this project is

OrderOps Admin is a Next.js App Router app that simulates a
support/finance admin tool for orders and (read-only) payment-link
operations. Payments themselves are handled by an external provider
abstraction called **PaymentsHub**. OrderOps owns orders, the local
payment-session projection, operational workflow, and the audit trail.

The baseline does not implement any payment-session mutation behaviour.
Payment sessions are seed-only and read-only here.

## Working principles

- **Server Components by default.** Use small Client Components only
  for interactivity (dialogs, theme toggle, filters). Server Actions
  drive baseline order CRUD; route handlers are not needed.
- **Domain rules live in feature modules.** Routes and Server Actions
  must call the order application service rather than poking
  persistence or PaymentsHub directly.
- **Money is integer cents.** Never store or compute monetary values as
  floating-point. Use `src/features/orders/money.ts` to parse decimal
  user input.
- **Payment sessions are read-only.** Do not add UI affordances that
  mutate `payment_sessions` rows. Do not introduce write-capable
  PaymentsHub methods until a task explicitly requires them.
- **PaymentsHub is the provider-wrapper boundary.** It runs in-process
  (no separate HTTP service). Sessions returned by PaymentsHub are
  provider-shaped; the projection mapper lives next to the client.
- **Audit every order CRUD action.** Create/update/delete go through
  the order application service, which records an event with actor
  `demo.support@orderops.local`.

## Framework note (read before writing code)

Next.js 16 changed several conventions that older training data may
contradict. When in doubt, consult `node_modules/next/dist/docs/`
(installed locally) before writing code. Notable points:

- `page.tsx` `params` and `searchParams` are `Promise<…>` and must be
  `await`ed.
- `next lint` no longer ships with the CLI; ESLint runs directly
  (`eslint-config-next/core-web-vitals` flat config in
  `eslint.config.mjs`).
- shadcn/ui ships with Base UI under the hood; many primitives accept a
  `render={<Element />}` prop in place of the old `asChild` pattern.

## Validation loop

Run these for any non-trivial change:

```bash
bun install
bun run lint
bun run typecheck
bun test
bun run build
```

See [`docs/validation.md`](docs/validation.md) for what each command
covers and what counts as "done".

## Docs map

- [`docs/README.md`](docs/README.md) — index, start here when picking
  what to load.
- Architecture: [`docs/architecture.md`](docs/architecture.md)
- Module conventions:
  [`docs/module-conventions.md`](docs/module-conventions.md)
- Frontend conventions:
  [`docs/frontend-conventions.md`](docs/frontend-conventions.md)
- Validation: [`docs/validation.md`](docs/validation.md)
- Domains:
  [`docs/domains/orders.md`](docs/domains/orders.md),
  [`docs/domains/payment-sessions.md`](docs/domains/payment-sessions.md),
  [`docs/domains/audit.md`](docs/domains/audit.md)
- Integrations:
  [`docs/integrations/paymentshub.md`](docs/integrations/paymentshub.md)

## Out of scope (baseline)

Auth, deployment, real payment providers, multi-tenancy, accounting,
real PII, customer-facing checkout flows, write-capable PaymentsHub
methods, soft delete or compliance retention for orders, pagination or
user-controlled sorting on the order list, dashboards beyond the order
list, and CI/CD.
