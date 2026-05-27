# Module conventions

These are the project-wide rules for organising code under `src/`.
They apply to all features and integrations.

## Feature-first organisation

Each feature lives in a directory under `src/features/<feature>/` and
owns:

- `schemas.ts` — Zod input schemas for actions/services.
- `service.ts` (or `*.service.ts`) — application service that
  orchestrates domain rules, persistence, and audit.
- `repository.ts` — typed read/list helpers backed by Drizzle.
- `*.ts` — small domain utilities (`money.ts`, `ids.ts`,
  `status-meta.ts`).
- `__tests__/` — unit/integration tests using `bun test`.

Integrations live under `src/integrations/<vendor>/` with the same
conventions:

- `types.ts` — provider-shaped types.
- `projection.ts` — mappers between provider shape and local rows.
- `client.ts` — the integration client (read-only at baseline).
- `index.ts` — public surface re-exports.

## Dependency rules

- **Routes (`app/`) call feature/application services.** They never
  touch `db/` or `integrations/` directly. The order CRUD path is
  `app/orders/actions.ts → features/orders/service → db/`.
- **Application services own audit writes.** Audit events are only
  created inside the order application service (or by the seed data).
- **Provider state is read through PaymentsHub.** The
  `payment_sessions` table is OrderOps's projection of provider-owned
  state; treat it as immutable from OrderOps and read it via
  `features/payment-sessions/repository.ts` or
  `integrations/paymentshub/client.ts`.
- **Tests use an in-memory database.** `createDatabase(":memory:")` +
  `runMigrations(db)` + `seedDatabase(db)` is the test fixture. Tests
  must never touch the dev database.

## Naming and imports

- Use the `@/` path alias for absolute imports inside `src/`.
- Module-local helpers stay in the same directory as the consumer; do
  not create a `lib/` of shared helpers without first asking whether
  it belongs in the consuming feature.
- Each feature surfaces a small public API. If something only one
  caller needs leaks across modules, keep it private and import it
  via a relative path inside the same module.

## Server / Client component boundary

- Server Components fetch data and render layout. Client Components
  exist only for interactivity (dialogs, dropdowns, forms with
  pending state, the theme toggle, the search filter form).
- Route files (`page.tsx`, `layout.tsx`) stay thin. Anything
  non-trivial moves into a colocated `_components/` directory or into
  a feature module.
- Pages that read the database use `export const dynamic =
  "force-dynamic"` so Bun's `bun:sqlite` is not invoked during
  static prerender.

## Status workflows

Status enums (`order.status`, `payment_session.status`,
`payment_session.paymentStatus`, `audit.eventType`) are defined in
`src/db/schema.ts` and re-used everywhere via the typed exports. No
parallel enum lists; if a new status is needed, add it to the schema
and ship a Drizzle migration.

## Permission helpers

The baseline does not have an auth/permission system. All mutations
use the fixed demo actor `demo.support@orderops.local`. When a real
permission helper is introduced later, it should live in
`src/features/audit/` (the actor source) or in a new
`src/features/auth/` module, not be scattered through routes.

## Testing

- `bun test` is the test runner.
- Tests are colocated with the code they cover under
  `__tests__/*.test.ts`.
- Use `:memory:` SQLite for any test that needs persistence.
- Prefer behaviour-oriented tests over implementation-detail tests.

## Accessibility baseline

- Use semantic buttons and links — never `<div onClick>`.
- Label every form field; pair errors with the field via `role="alert"`
  text below the input.
- Status indicators must carry meaning beyond colour
  (`StatusBadge` does this with a glyph).
- Keep keyboard focus visible; do not strip outline styles.
