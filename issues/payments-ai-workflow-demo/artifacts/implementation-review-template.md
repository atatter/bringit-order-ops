# Payments AI Workflow Demo Review

## Summary

- Feature:
- OrderOps behavior changed:
- PaymentsHub behavior used:

## Changed behavior

- [ ] Order detail lists live PaymentsHub payments by order reference.
- [ ] Create payment sends order reference, customer name, customer
      email, amount cents, currency, and description.
- [ ] Refresh status reads PaymentsHub as the source of truth.
- [ ] Resend payment request calls PaymentsHub and shows returned
      metadata.

## Integration decisions

- PaymentsHub is a local demo sandbox standing in for an external
  payment system.
- PaymentsHub remains the source of truth for payment status and resend
  metadata.
- OrderOps does not persist provider payments locally for this demo
  flow.
- Local sync, reconciliation, webhooks, refunds, and real payment rails
  are out of scope.

## Validation evidence

- OrderOps commands:
  - `bun run lint`
  - `bun run typecheck`
  - `bun test`
  - `bun run build`
  - `bun run db:reset`
- PaymentsHub commands:
  - `bun test`
  - `bun src/server.ts`
- HTTP checks:
  - Read OpenAPI docs.
  - Confirm unauthenticated `/payments` returns `401`.
  - List payments by `externalReference` through `paymentshub:request`.
  - Create payment through `paymentshub:request`.
  - Read payment by ID through `paymentshub:request`.
  - Resend payment request through `paymentshub:request`.

## Manual checks

- [ ] Open an order with existing PaymentsHub payments.
- [ ] Open an order with no PaymentsHub payments.
- [ ] Create a payment from an order detail page.
- [ ] Refresh payment status.
- [ ] Resend an existing payment request.
- [ ] Confirm provider errors stay scoped to the payments area.

## Risks

- PaymentsHub stores payments in memory, so created payments disappear
  when the mock service restarts.
- The mock API is deterministic demo infrastructure, not a real
  provider contract.

## Follow-up work

- None required for the demo first version.
