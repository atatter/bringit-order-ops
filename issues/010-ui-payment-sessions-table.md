# 010: Build read-only payment sessions table

Type: AFK  
UI: Yes  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add the read-only payment sessions table to the order detail page. The table should make provider-owned payment-session state visible without exposing any mutation affordances.

## Acceptance criteria

- [ ] Order detail shows a single payment sessions table, not separate current/history panels.
- [ ] Table includes useful fields such as provider session reference, amount, session status, payment status, created time, expires time, last sent time, and payment URL.
- [ ] Session and payment statuses use badges that do not rely on color alone.
- [ ] Payment URLs are display/copy only and are not clickable navigation.
- [ ] Orders with no payment sessions show "No payment sessions yet."
- [ ] No UI affordance creates, edits, deletes, or otherwise mutates payment sessions.
- [ ] Narrow screens handle the table with horizontal scrolling or an equivalent shadcn-friendly responsive pattern.

## Blocked by

- [005: Add read-only PaymentsHub boundary](005-add-read-only-paymentshub-boundary.md)
- [009: Build order detail read model UI](009-ui-order-detail-read-model.md)
