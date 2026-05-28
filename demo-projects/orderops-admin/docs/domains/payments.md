# Payments

Payments are OrderOps's local projection of provider-owned
state. Each row in `payments` is a mirror of a payment that
PaymentsHub created.

## Read-only at baseline

There is no UI affordance that creates, edits, deletes, or otherwise
mutates a `payments` row in the baseline. The seed inserts a
small set of payments covering the operational shapes the baseline
needs to display.

Do not add write paths to this module without first introducing a
PaymentsHub write capability behind a task-specific change.

## Status model

`payments` carries two enums that mirror the provider's
vocabulary:

| Column          | Values                                |
|-----------------|---------------------------------------|
| `status`        | `open` / `complete` / `expired` / `cancelled` |
| `paymentStatus` | `unpaid` / `paid` / `failed`          |

- `status=open, paymentStatus=unpaid` — a live link awaiting payment.
- `status=complete, paymentStatus=paid` — payment closed by a payment.
- `status=complete, paymentStatus=failed` — payment closed by a
  failed payment attempt.
- `status=expired, paymentStatus=unpaid` — payment timed out.
- `status=cancelled, paymentStatus=unpaid` — link cancelled before
  payment.

The local row may also store optional metadata:
`providerPaymentLinkId`, `lastSentAt`, `expiresAt`, and `paymentUrl`.
Payment URLs are intentionally display/copy only in the UI; they are
not clickable navigation.

## Seed coverage

The seed inserts one of each payment shape across multiple orders.
One order (`ord_1008`) has three payments to show how multiple
historical payments render in the order detail table.

## Read path

`listPaymentsForOrder(db, orderId)` in
`src/features/payments/repository.ts` returns payments for a
given order sorted by `createdAt` ASC. The order detail page renders
them as a single table — no separation of "current" and "historical"
panels.
