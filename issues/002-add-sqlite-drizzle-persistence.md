# 002: Add SQLite and Drizzle persistence

Type: AFK  
UI: No  
Status: Done

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add SQLite persistence with Drizzle schema, generated migrations, and local database scripts for the baseline OrderOps data model.

The schema should cover `orders`, `payment_sessions`, and `audit_events` only. Payment sessions are stored as OrderOps's local projection of provider-owned state.

## Acceptance criteria

- [x] Drizzle is configured for SQLite.
- [x] Schema exists for `orders`, `payment_sessions`, and `audit_events`.
- [x] Timestamp columns use ISO text strings.
- [x] Money values are stored as integer cents, not floating-point values.
- [x] Migrations can be generated and applied.
- [x] Scripts exist for `db:generate`, `db:migrate`, `db:seed`, and `db:reset`, or equivalent names later documented in validation docs.
- [x] Tests use an isolated SQLite test database or in-memory database and never mutate the development database.

## Blocked by

- [001: Scaffold OrderOps Admin app](001-scaffold-orderops-admin.md)
