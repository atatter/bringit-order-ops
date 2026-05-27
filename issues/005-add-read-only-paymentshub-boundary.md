# 005: Add read-only PaymentsHub boundary

Type: AFK  
UI: No  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add a small read-only PaymentsHub integration module that represents the provider-wrapper boundary and maps deterministic provider-shaped session data into local payment-session projection concepts.

The baseline must not include unused write-capable PaymentsHub methods.

## Acceptance criteria

- [ ] PaymentsHub is implemented as an in-process module, not a separate HTTP service.
- [ ] PaymentsHub exposes only read/model behavior needed by the baseline.
- [ ] Payment-session status is modeled as `open`, `complete`, `expired`, or `cancelled`.
- [ ] Payment status is modeled as `unpaid`, `paid`, or `failed`.
- [ ] Payment-session state is treated as provider-owned projected state.
- [ ] The app reads local SQLite projected payment sessions for UI; no network service is required.
- [ ] Automated tests cover the read/model behavior and boundary assumptions.
- [ ] No unused write-capable integration methods are present.

## Blocked by

- [002: Add SQLite and Drizzle persistence](002-add-sqlite-drizzle-persistence.md)
- [003: Seed deterministic demo order data](003-seed-demo-order-data.md)
