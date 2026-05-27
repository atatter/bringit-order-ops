# 002: Add SQLite and Drizzle persistence

Type: AFK  
UI: No  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add SQLite persistence with Drizzle schema, generated migrations, and local database scripts for the baseline OrderOps data model.

The schema should cover `orders`, `payment_sessions`, and `audit_events` only. Payment sessions are stored as OrderOps's local projection of provider-owned state.

## Acceptance criteria

- [ ] Drizzle is configured for SQLite.
- [ ] Schema exists for `orders`, `payment_sessions`, and `audit_events`.
- [ ] Timestamp columns use ISO text strings.
- [ ] Money values are stored as integer cents, not floating-point values.
- [ ] Migrations can be generated and applied.
- [ ] Scripts exist for `db:generate`, `db:migrate`, `db:seed`, and `db:reset`, or equivalent names later documented in validation docs.
- [ ] Tests use an isolated SQLite test database or in-memory database and never mutate the development database.

## Blocked by

- [001: Scaffold OrderOps Admin app](001-scaffold-orderops-admin.md)
