# 008: Build order create/edit/delete dialogs

Type: AFK  
UI: Yes  
Status: Done

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Build shadcn-based create, edit, and delete dialogs for baseline order CRUD. Mutations should use Server Actions that call the order application service.

## Acceptance criteria

- [x] Create order dialog includes reference/title, customer name, customer email, total amount, currency, status defaulting to `open`, and internal note.
- [x] Edit order dialog includes reference/title, customer name, customer email, total amount, currency, editable status, and internal note.
- [x] Editable status values are `open`, `on_hold`, `cancelled`, and `disputed`; `paid` is not set manually through the form.
- [x] Currency select includes `EUR`, `USD`, and `GBP`, defaulting to `EUR`.
- [x] Amount input accepts decimal currency values and stores integer cents through the application service.
- [x] Delete uses a shadcn alert dialog confirmation.
- [x] Delete is blocked for paid orders and allowed for non-paid orders.
- [x] Forms show pending/loading state, field validation errors, and user-visible server errors.
- [x] Successful mutations close dialogs, refresh/revalidate data, and use `sonner` lightly for success notifications.
- [x] No optimistic UI is required.

## Blocked by

- [004: Implement order domain, CRUD services, and audit](004-implement-order-domain-and-audit.md)
- [006: Build shadcn admin shell and theme support](006-ui-admin-shell-theme.md)
- [007: Build orders list UI with server search/filter](007-ui-orders-list.md)
