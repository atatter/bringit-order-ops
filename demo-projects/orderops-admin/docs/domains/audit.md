# Audit

`audit_events` is the operational trail for an order. The baseline
records events for the order CRUD lifecycle and surfaces them on the
order detail timeline.

## Event types

| Event type                | Source                                  |
|---------------------------|-----------------------------------------|
| `order_created`           | `createOrderService.createOrder`        |
| `order_updated`           | `createOrderService.updateOrder`        |
| `order_deleted`           | `createOrderService.deleteOrder`        |
| `payment_link_created`    | Seed only (baseline)                    |
| `payment_link_sent`       | Seed only (baseline)                    |
| `payment_session_expired` | Seed only (baseline)                    |
| `payment_received`        | Seed only (baseline)                    |

The four `payment_*` event types exist in the schema so the seed can
populate a realistic timeline, but no baseline code path creates them
at runtime.

## Actor

All baseline-created events use the fixed demo actor
`demo.support@orderops.local`. This constant lives in
`src/features/audit/constants.ts`. Do not hand-roll actor strings
anywhere else.

## Writer

`createAuditWriter(db)` returns an `AuditWriter` used by the order
application service. It inserts rows directly into `audit_events`.
The order service also accepts an optional `onAudit` observer so
tests can assert events were recorded even when the order row (and
its cascade-deleted audit rows) are removed in the same transaction.

## Read path

`listAuditEventsForOrder(db, orderId)` returns events for a single
order sorted by `createdAt` ASC. The order detail page renders them
as a compact vertical timeline; there is no global audit page in the
baseline.

## Retention

Audit rows cascade-delete with their parent order. This is acceptable
for the demo baseline. Compliance retention, soft-delete, and
forensic-only retention are explicitly out of scope.
