# 005: Resend a payment request from order detail

Type: AFK  
UI: Yes  
Status: Todo

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Add the resend action for an existing PaymentsHub payment. From the
order detail payments table, a user should be able to resend the
payment request through `POST /payments/{paymentId}/resend`, then see
the updated resend metadata from the provider.

This slice demonstrates the operational workflow users previously had
to perform in the separate payment system.

## Acceptance criteria

- [ ] Each resendable payment row exposes a clear resend action.
- [ ] Resend calls `POST /payments/{paymentId}/resend` with the demo
      bearer token.
- [ ] Successful resend updates visible provider metadata such as
      `resendCount`, `lastSentAt`, or `updatedAt`.
- [ ] The UI shows a pending state for the row or payments area while
      resend is running.
- [ ] Provider errors are shown as scoped user-facing errors.
- [ ] Tests cover successful resend, unknown payment/provider failure,
      and visible metadata refresh.
- [ ] The implementation does not add local provider payment
      persistence.

## Blocked by

- [002: Read live PaymentsHub payments by order reference](002-read-live-payments-by-order-reference.md)
