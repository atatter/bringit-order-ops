# 009: Build order detail read model UI

Type: AFK  
UI: Yes  
Status: Todo

## Parent

PRD: `/Users/aleks.tatter/Projects/atatter/bringit-2026-05/wiki/analyses/invoiceflow-demo-project-prd.md`

## What to build

Build the order detail page shell and read model for the baseline order data. The page should compose order summary, CRUD entry points, payment sessions, and audit timeline areas without adding payment-session mutation behavior.

## Acceptance criteria

- [ ] Order detail page loads by order ID or reference according to the chosen route convention.
- [ ] Missing order detail routes show a not-found state with `Back to orders`.
- [ ] Detail page includes a simple `Back to orders` link to `/orders`; prior search/filter params do not need to be preserved.
- [ ] Order summary shows reference/title, customer name, customer email, total amount, currency, status, updated time, and internal note where present.
- [ ] Detail page exposes edit/delete entry points wired to the CRUD dialogs.
- [ ] Route/page files stay thin and call feature/application services for data.
- [ ] Route-level error handling exists where practical.

## Blocked by

- [004: Implement order domain, CRUD services, and audit](004-implement-order-domain-and-audit.md)
- [005: Add read-only PaymentsHub boundary](005-add-read-only-paymentshub-boundary.md)
- [006: Build shadcn admin shell and theme support](006-ui-admin-shell-theme.md)
