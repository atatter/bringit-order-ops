# Architecture

OrderOps Admin is a modular monolith. Modules talk through small,
documented seams; cross-module imports stick to the boundaries below.

## Modules

- **`src/db/`** — persistence module. Drizzle schema, the SQLite
  client, the migrator, and the deterministic seed live here. Callers
  in feature modules import the schema's typed accessors but never
  reach into private SQL details.
- **`src/features/orders/`** — order domain and application service.
  Owns order statuses, Zod schemas, money parsing, ID generation, the
  repository (read/list), and `createOrderService()`, the CRUD
  application service that emits audit events.
- **`src/features/audit/`** — audit module. Owns the fixed demo actor
  constant, the `AuditWriter` used by the order service, and the
  read-side repository for the order detail timeline.
- **`src/features/payment-sessions/`** — payment-session read model.
  Lists the local projection rows for an order detail page. The
  baseline does not provide write helpers here.
- **`src/integrations/paymentshub/`** — PaymentsHub integration. An
  in-process client exposing read-only access to provider-shaped
  session data, plus the projection mapper between provider shape and
  the local `payment_sessions` row shape.
- **`src/components/ui/`** — generated shadcn primitives (button,
  dialog, sidebar, table, …). Treat as vendored.
- **`src/components/admin/`** — project-specific shell primitives:
  `AdminShell`, `AppSidebar`, `ThemeProvider`, `ThemeToggle`,
  `StatusBadge`, `CopyButton`.
- **`src/app/`** — Next.js App Router routes and Server Actions.
  Pages stay thin: they fetch from feature repositories/services and
  hand data to feature-scoped components.

## Dependency flow

```
app/  ──▶  features/  ──▶  db/
   │           │
   │           └──▶  integrations/paymentshub/
   ▼
components/ui/, components/admin/
```

- Routes (`app/`) call feature/application services. They do not call
  Drizzle or PaymentsHub directly.
- The order application service is the only place that mutates orders
  or records audit events. It does not call PaymentsHub.
- PaymentsHub reads from `payment_sessions`. The baseline never has a
  payment-session write path; provider-owned state is treated as
  immutable from OrderOps's side.
- UI primitives in `components/` know nothing about the database.

## Server / Client boundary

- Pages and layouts are Server Components by default. They run under
  Bun, which is why scripts use `bun --bun next …`.
- Interactivity uses small Client Components in `_components/`
  directories next to their route, or in `components/admin/` when
  reused.
- Baseline mutations use Server Actions colocated with the route
  (`app/orders/actions.ts`). The action validates input with the
  shared Zod schema, calls the order service, and revalidates the
  affected paths.

## Why PaymentsHub is a module boundary

OrderOps is not a payment processor. PaymentsHub is the provider
wrapper — a single seam in the codebase where provider-shaped data
enters the system. By keeping it as a module, we can model real
provider/local state separation without dragging an external service
or any real credentials into the demo. Adding new provider behaviour
later means changing one module, not the whole UI.
