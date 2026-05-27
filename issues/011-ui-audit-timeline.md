# 011: Build order audit timeline UI

Type: AFK  
UI: Yes  
Status: Done

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Add the compact vertical audit timeline to the order detail page. It should show seeded historical events and CRUD audit events for non-deleted orders.

## Acceptance criteria

- [x] Order detail shows audit as a compact vertical timeline.
- [x] Each timeline item includes timestamp, event type badge, actor, and summary.
- [x] Seeded payment-related events and CRUD-generated events display together chronologically.
- [x] Orders with no audit events show "No audit events yet."
- [x] No global audit page is added.
- [x] Timeline presentation is accessible and readable in light and dark mode.

## Blocked by

- [004: Implement order domain, CRUD services, and audit](004-implement-order-domain-and-audit.md)
- [009: Build order detail read model UI](009-ui-order-detail-read-model.md)
