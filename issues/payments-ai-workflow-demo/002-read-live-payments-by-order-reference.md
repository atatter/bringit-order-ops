# 002: Read live PaymentsHub payments by order reference

Type: AFK  
UI: Yes  
Status: Done

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Change the order detail payment read path so OrderOps reads payments
from the PaymentsHub HTTP API by order reference. The order detail page
should continue to show a payments table, but the data should come from
`GET /payments?externalReference=<order-reference>` rather than local
seeded payment rows.

The slice should include the integration boundary, configuration for the
PaymentsHub base URL and demo token, UI loading/error behavior that
fits the existing admin surface, and tests around the external behavior.

## Acceptance criteria

- [x] Order detail fetches payments using the order's human reference,
      for example `ORD-1001`, as `externalReference`.
- [x] PaymentsHub base URL and bearer token are configurable through
      environment variables with demo-friendly defaults documented.
- [x] The payments table renders provider payments returned by the
      PaymentsHub API.
- [x] Empty results show the existing empty payments state.
- [x] Provider errors do not crash the whole order detail page; the
      payments area shows a scoped error state.
- [x] Tests cover successful list, empty list, unauthorized/provider
      failure handling, and the reference mapping.
- [x] The implementation does not add a local sync pipeline or persist
      provider payments in OrderOps.

## Blocked by

- [001: Add demo discovery and API validation artifacts](001-demo-discovery-and-api-validation-artifacts.md)
