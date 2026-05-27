# 007: Build orders list UI with server search/filter

Type: AFK  
UI: Yes  
Status: Done

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Build the `/orders` list screen as the primary app entry point. The list should focus on order information only and use server-side data loading from URL search params.

## Acceptance criteria

- [x] `/` redirects to `/orders`.
- [x] The order list shows order reference/title, customer name, customer email, total amount, order status, updated time, and a view/action affordance.
- [x] The order list does not show payment-session columns.
- [x] Search by customer, order reference/title, or email uses URL search params.
- [x] Status filtering uses URL search params.
- [x] Data loading/filtering happens server-side.
- [x] Default sorting is most recently updated first.
- [x] No pagination or user-controlled sorting is added.
- [x] Empty list state shows "No orders found" with create affordance.
- [x] Empty search/filter state shows "No matching orders" with clear/reset filters affordance.

## Blocked by

- [004: Implement order domain, CRUD services, and audit](004-implement-order-domain-and-audit.md)
- [006: Build shadcn admin shell and theme support](006-ui-admin-shell-theme.md)
