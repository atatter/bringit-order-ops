# 003: Seed deterministic demo order data

Type: AFK  
UI: No  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Create deterministic seed data for the baseline app. The seed should make the order and payment-session domain visible without adding payment-session mutation behavior.

Seeded records should use human-readable IDs such as `ord_1001`, `ps_1001_a`, and `evt_1001_01`.

## Acceptance criteria

- [ ] Seed data includes 8 to 10 orders.
- [ ] Seed coverage includes open, paid, cancelled, disputed, and on-hold orders.
- [ ] Seed coverage includes open unpaid, failed, expired, paid, cancelled, and historical payment-session examples.
- [ ] Seed data avoids multiple simultaneously open unpaid payment sessions for one order.
- [ ] Seeded customer emails use obvious demo domains such as `example.com` or `demo.orderops.local`.
- [ ] Seeded payment URLs are fake provider-like URLs such as `https://pay.paymentshub.local/session/ps_1001_a`.
- [ ] `db:reset` recreates the local development database from migrations and deterministic seed data.

## Blocked by

- [002: Add SQLite and Drizzle persistence](002-add-sqlite-drizzle-persistence.md)
