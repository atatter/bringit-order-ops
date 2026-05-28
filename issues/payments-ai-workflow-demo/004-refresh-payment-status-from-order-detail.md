# 004: Refresh payment status from order detail

Type: AFK  
UI: Yes  
Status: Done

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Add a payment status refresh action to the order detail payments area.
Refreshing should ask PaymentsHub for the current provider state and
update what the user sees in OrderOps. The status remains provider-owned;
OrderOps must not invent or manually mutate payment status.

The simplest acceptable implementation can refresh the payment list by
order reference. If the implementation already has a provider payment
ID available in the UI, it may use `GET /payments/{paymentId}` for a
single-row refresh.

## Acceptance criteria

- [x] Users can refresh payment status from the order detail payments
      area.
- [x] Refresh uses PaymentsHub as the source of truth.
- [x] The UI shows a pending state while refresh is running.
- [x] Successful refresh updates the visible payment status values.
- [x] Provider errors are shown in the payments area without breaking
      the rest of the order detail page.
- [x] Tests cover successful refresh, provider failure, and the rule
      that OrderOps does not manually set provider-owned statuses.
- [x] No local provider payment persistence or sync pipeline is added.

## Blocked by

- [002: Read live PaymentsHub payments by order reference](002-read-live-payments-by-order-reference.md)
