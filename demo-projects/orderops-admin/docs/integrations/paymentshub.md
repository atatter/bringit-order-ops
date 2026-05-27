# PaymentsHub integration

PaymentsHub represents the internal provider-wrapper boundary in
OrderOps Admin. In a real product it would sit in front of a hosted
payment provider; in this demo it runs in-process so the project has
no external dependencies at run time.

## What it owns

- Provider-shaped session payloads (`PaymentsHubSession`) returned to
  the rest of the app. The provider vocabulary (`status` ∈
  `open|complete|expired|cancelled`, `paymentStatus` ∈
  `unpaid|paid|failed`) is what the rest of the code reads.
- The projection mapper that converts provider-shaped sessions into
  local `payment_sessions` rows (`projectSession`) and back
  (`liftSession`).
- The read-only client (`createPaymentsHubClient(db)`):
  - `listSessionsForOrder(orderId)`
  - `getSessionByProviderId(providerSessionId)`

No HTTP. No real provider credentials. No network access at any
point.

## What it does **not** own

- Writes. There are no PaymentsHub methods that create, update,
  cancel, expire, send, or otherwise mutate payment sessions in the
  baseline. Adding them is task-specific work, not baseline work.
- Order state. PaymentsHub does not manufacture order `status`. The
  order's `paid` status is a separate concern handled by the order
  application service in a payment flow (not present in the
  baseline).

## How callers use it

- The order detail page reads payment sessions through
  `features/payment-sessions/repository.ts`, which queries the local
  projection directly. This is the fast path used by the UI.
- The PaymentsHub client (`createPaymentsHubClient`) is the seam to
  use whenever code needs provider-shaped session data (for example,
  a future task that maps provider events into local audit events).
- Routes and Server Actions must not import PaymentsHub directly —
  go through an application service.

## Data integrity

`payment_sessions` is the local projection of provider-owned state.
OrderOps should not invent `status` or `paymentStatus` values; those
must come from PaymentsHub. The seed sets up consistent
combinations; new test scenarios should follow the same shapes.
