# Payments AI Workflow Demo Discovery Notes

PaymentsHub is a local demo sandbox that stands in for an external
payment system. OrderOps owns the order record and operational admin
workflow. PaymentsHub owns payment creation, payment status, send
metadata, and payment URLs.

## Current workflow

- Support opens an order in OrderOps to understand customer, amount,
  currency, and order status.
- Payment work happens in PaymentsHub, outside the OrderOps admin
  surface.
- Support must switch systems to create a payment, check whether the
  customer has paid, and resend the payment request.

## Desired first version

- On the OrderOps order detail page, list live PaymentsHub payments by
  `externalReference` using the human order reference, for example
  `ORD-1007`.
- Create a PaymentsHub payment from the order detail page using order
  reference, customer name, customer email, amount cents, currency, and
  a concise description.
- Refresh payment status from PaymentsHub without inventing provider
  status locally.
- Resend an existing payment request through PaymentsHub and show the
  returned metadata such as `resendCount`, `lastSentAt`, and
  `updatedAt`.

## Out of scope

- Refunds.
- Bulk payments.
- Payment approvals.
- Reconciliation.
- Webhooks.
- Local provider-payment persistence or sync projections.
- Real payment rails or real provider credentials.
