# 003: Create a payment from order detail

Type: AFK  
UI: Yes  
Status: Todo

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Add the first write-capable payment action: creating a PaymentsHub
payment from an OrderOps order detail page. The action should send the
order reference, customer details, amount, currency, and a useful
description to `POST /payments`, then refresh the payments area so the
new provider payment is visible.

This is the key transition in the demo from read-only visibility to
doing the payment work without leaving OrderOps.

## Acceptance criteria

- [ ] Order detail exposes a clear create payment action using existing
      admin UI conventions.
- [ ] Create payment sends `externalReference`, customer name, customer
      email, amount cents, currency, and description to PaymentsHub.
- [ ] Successful creation refreshes the payments table and shows the
      newly created payment.
- [ ] Validation prevents creating payments for orders that lack the
      required customer or amount data.
- [ ] Provider validation/auth failures are shown as scoped user-facing
      errors.
- [ ] Tests cover request mapping, successful creation, failed
      provider response, and UI/action behavior.
- [ ] The implementation does not persist the provider payment locally.

## Blocked by

- [002: Read live PaymentsHub payments by order reference](002-read-live-payments-by-order-reference.md)
