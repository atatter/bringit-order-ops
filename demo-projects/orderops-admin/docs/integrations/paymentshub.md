# PaymentsHub integration

PaymentsHub represents the provider-wrapper boundary in OrderOps
Admin. In a real product it would sit in front of a hosted payment
provider; in this demo it is a local HTTP sandbox in
`../paymentshub-mock`.

## Configuration

OrderOps uses demo-friendly defaults:

| Variable | Default |
|---|---|
| `PAYMENTSHUB_BASE_URL` | `http://localhost:4010` |
| `PAYMENTSHUB_API_TOKEN` | `demo-payments-token` |

All `/payments` requests are sent with
`Authorization: Bearer <PAYMENTSHUB_API_TOKEN>`.

## What it owns

- Provider-shaped payment payloads (`PaymentsHubPayment`) returned by
  the local sandbox.
- Payment status and send metadata returned by PaymentsHub.
- The HTTP client (`createPaymentsHubClient()`):
  - `listPaymentsByExternalReference(externalReference)`

## What it does **not** own

- Order state. PaymentsHub does not manufacture order `status`. The
  order's `paid` status is a separate concern handled by the order
  application service in a payment flow (not present in the
  baseline).
- Write operations. Creating payments and resending payment requests
  are intentionally left for the live demo implementation work.
- Local provider-payment persistence. The live demo flow reads from
  PaymentsHub by `externalReference` and does not sync provider rows
  into OrderOps.
- Refunds, reconciliation, webhooks, or real payment rails.

## How callers use it

- The order detail page reads payments with the human order reference,
  for example `ORD-1007`, as PaymentsHub `externalReference`.
- The refresh action re-reads PaymentsHub through the client, then
  revalidates the order detail page.
- Provider errors are caught at the payments area so the rest of the
  order detail page can still render.

## Data integrity

PaymentsHub owns payment status. OrderOps should not invent or
manually mutate provider-owned payment status values.
