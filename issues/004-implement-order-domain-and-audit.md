# 004: Implement order domain, CRUD services, and audit

Type: AFK  
UI: No  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Implement the non-UI baseline order behavior: order status definitions, create/edit/delete application services, Zod validation, money parsing/storage rules, and audit-event creation for CRUD actions.

Server Actions and UI are handled in later UI issues; this issue should provide the tested application behavior those actions will call.

## Acceptance criteria

- [ ] Order statuses are `open`, `on_hold`, `paid`, `cancelled`, and `disputed`.
- [ ] Create/edit input is validated with shared Zod schemas.
- [ ] Currency is limited to `EUR`, `USD`, and `GBP`, defaulting to `EUR`.
- [ ] Amount input can be converted to integer cents without floating-point storage.
- [ ] Edit can move freely between `open`, `on_hold`, `cancelled`, and `disputed`; normal edit does not set `paid`.
- [ ] Delete is allowed for non-paid orders and blocked for paid orders.
- [ ] Deleting a non-paid order may cascade related payment sessions and audit events.
- [ ] Create, update, and delete operations create audit events with actor `demo.support@orderops.local`.
- [ ] Domain/application tests cover create, edit, delete, paid-delete blocking, and audit creation.

## Blocked by

- [002: Add SQLite and Drizzle persistence](002-add-sqlite-drizzle-persistence.md)
- [003: Seed deterministic demo order data](003-seed-demo-order-data.md)
