# Orders

Orders are OrderOps's primary owned aggregate.

## Statuses

`order.status` is one of:

- `open` — default for new orders.
- `on_hold` — operational pause; customer or finance pre-conditions.
- `paid` — set by payment flows after a session reaches
  `paymentStatus = "paid"`. The baseline does not set this through the
  edit form.
- `cancelled` — order closed without payment.
- `disputed` — payment was received but later disputed by the customer.

The baseline does **not** implement a status state machine. The edit
form lets the user move between `open`, `on_hold`, `cancelled`, and
`disputed`. `paid` is intentionally outside the editable set.

## Editable fields

| Field             | Notes                                                      |
|-------------------|------------------------------------------------------------|
| `reference`       | Required, unique. Free-form (e.g. `ORD-1042`).             |
| `title`           | Short human-readable description.                          |
| `customerName`    | Stored on the order; no separate `customers` table.        |
| `customerEmail`   | Required, validated as email. Demo seeds use fake domains. |
| `totalAmount`     | Decimal input; stored as integer cents in `totalAmountCents`. |
| `currency`        | `EUR` (default), `USD`, or `GBP`. No conversion.           |
| `status`          | `open` / `on_hold` / `cancelled` / `disputed` (edit form). |
| `internalNote`    | Optional free text shown only to support staff.            |

## Application service

All CRUD goes through `createOrderService(db)` in
`src/features/orders/service.ts`:

- `createOrder(input, actor?)` — validates with
  `createOrderInputSchema`, parses amount to cents, inserts the order,
  records an `order_created` audit event.
- `updateOrder(orderId, input, actor?)` — validates with
  `editOrderInputSchema`, rejects `paid` status via the schema, records
  an `order_updated` event with before/after snapshots.
- `deleteOrder(orderId, actor?)` — throws
  `OrderDeletionBlockedError` if the order is `paid`. Otherwise
  records an `order_deleted` event inside a transaction and then
  cascades the order. Audit and payment-session rows for that order
  cascade with it (compliance retention is out of scope for the demo).

## Errors

- `OrderNotFoundError` — surfaced as a not-found state or 4xx-ish UI.
- `OrderReferenceConflictError` — surfaced as a field error on
  `reference`.
- `OrderDeletionBlockedError` — surfaced in the delete confirmation
  dialog.

## Money

`src/features/orders/money.ts` parses decimal user input
(`"12.50"`, `"12,5"`, `"100"`) into integer cents. Floating-point
storage and arithmetic are forbidden for monetary values.

## Read path

`listOrders(db, { query?, status? })` powers the `/orders` list with
URL-driven search and status filtering, sorted by `updatedAt` DESC.
There is no pagination and no user-controlled sort in the baseline.

`findOrderById(db, id)` and `findOrderByReference(db, reference)`
power the detail page and unique-reference checks.
