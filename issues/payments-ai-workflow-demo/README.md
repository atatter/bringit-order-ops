# Payments AI Workflow Demo Issues

Parent PRD: [013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

These issues break the remaining demo work into independently
grabbable slices. The goal is to support the live AI workflow demo:
discovery notes, API inspection, API validation, implementation
planning, UI exploration, implementation, validation, and review.

## Status

| Issue | Title | Type | UI | Status | Blocked by |
|---|---|---|---|---|---|
| [001](001-demo-discovery-and-api-validation-artifacts.md) | Add demo discovery and API validation artifacts | AFK | No | Done | None |
| [002](002-read-live-payments-by-order-reference.md) | Read live PaymentsHub payments by order reference | AFK | Yes | Done | 001 |
| [003](003-create-payment-from-order-detail.md) | Create a payment from order detail | AFK | Yes | Todo | 002 |
| [004](004-refresh-payment-status-from-order-detail.md) | Refresh payment status from order detail | AFK | Yes | Done | 002 |
| [005](005-resend-payment-request-from-order-detail.md) | Resend a payment request from order detail | AFK | Yes | Todo | 002 |
| [006](006-generate-demo-review-artifacts.md) | Generate demo review artifacts | AFK | No | Todo | 003, 004, 005 |

## Notes

- PaymentsHub remains the source of truth for demo payments.
- OrderOps should query PaymentsHub by `externalReference`, using the
  human order reference such as `ORD-1007`.
- Do not add a production sync pipeline or local provider projection as
  part of these issues.
- Keep the live demo focused on up-front context gathering and
  validation before code.
