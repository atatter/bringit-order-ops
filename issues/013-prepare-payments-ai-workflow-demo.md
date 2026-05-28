# 013: Prepare Payments AI Workflow Demo

Type: Demo Prep  
UI: Yes  
Status: Done

## Problem Statement

OrderOps users currently manage orders in OrderOps and payments in a
separate payment system. As usage grows, switching between systems is
slow and error-prone. The demo needs to show how day-to-day AI helps
turn that vague business need into an understood, validated, and scoped
engineering plan before code is written.

The prepared repo should support that demo without making live setup
or terminology cleanup the interesting part of the presentation.

## Solution

Prepare the repo so the live demo can start from a clean business
request, discovery notes, and a realistic PaymentsHub API sandbox.
OrderOps should use the business term "payment" in user-facing and
demo-facing language. The mock PaymentsHub API should behave like an
external payment system while living in the same repository for
deterministic demos.

The live demo will show AI reading discovery notes and API docs,
testing the API, producing an integration brief, proposing UI options,
planning implementation, validating the work, and generating a review
document. Development is intentionally the smaller part of the story.

## User Stories

1. As a technical leader, I want to see the AI workflow start from an
   ambiguous business request, so that I can evaluate how context is
   gathered before implementation.
2. As a technical leader, I want to see discovery notes used as input,
   so that the demo reflects realistic user and business clarification
   work.
3. As a technical leader, I want to see API docs inspected before a
   plan is written, so that integration assumptions are explicit.
4. As a technical leader, I want to see real requests run against the
   provider sandbox, so that the demo separates documented behavior
   from confirmed behavior.
5. As a technical leader, I want the demo app to use the term
   "payment", so that implementation vocabulary does not distract from
   the business workflow.
6. As a business stakeholder, I want to understand that users can
   create payments, refresh payment status, and resend payment
   requests from OrderOps, so that the value is clear.
7. As a demo presenter, I want a deterministic PaymentsHub API running
   locally, so that the demo does not depend on third-party services.
8. As a demo presenter, I want PaymentsHub to expose OpenAPI docs, so
   that AI can inspect the integration contract during the demo.
9. As a demo presenter, I want PaymentsHub to require a fixed demo
   bearer token, so that authentication is realistic without adding
   setup complexity.
10. As a demo presenter, I want PaymentsHub to list payments by
    external order reference, so that OrderOps can show payments
    created directly in the payment system.
11. As a demo presenter, I want PaymentsHub to create payments with an
    external reference, so that new payments can be correlated to
    orders.
12. As a demo presenter, I want PaymentsHub to return a payment by ID,
    so that status refresh can be demonstrated for a known payment.
13. As a demo presenter, I want PaymentsHub to resend an unpaid payment
    request, so that the key user action can be demonstrated.
14. As an engineer, I want PaymentsHub state to be in memory, so that
    the mock remains simple and does not imply a production sync
    design.
15. As an engineer, I want local sync and reconciliation to be out of
    scope, so that the demo stays focused on context, validation, and
    a small useful feature.

## Implementation Decisions

- Add a separate same-repo demo project for the external PaymentsHub
  API sandbox.
- Name the provider documentation "PaymentsHub API".
- Use a fixed bearer token: `demo-payments-token`.
- Store provider payments in memory only.
- Use `externalReference` as the correlation field between OrderOps
  orders and PaymentsHub payments.
- Support `GET /payments?externalReference=<order-reference>` for
  existing provider-created payments.
- Support `POST /payments` for payment creation.
- Support `GET /payments/{paymentId}` for status refresh.
- Support `POST /payments/{paymentId}/resend` for resending payment
  requests.
- Do not add status mutation or paid/failed simulation endpoints.
- Rename demo-facing OrderOps terminology to "payment".
- Avoid adding a production sync pipeline or local provider projection
  as part of the demo preparation.

## Testing Decisions

- Test external behavior, not implementation details.
- Test the PaymentsHub API through HTTP requests where practical:
  authentication failure, list by external reference, create payment,
  get payment by ID, and resend payment.
- Keep existing OrderOps validation checks intact after terminology
  cleanup.
- Follow current repo validation habits: lint, typecheck, unit tests,
  and build for non-trivial changes.

## Out of Scope

- Real payment provider integration.
- Real payment rails, bank transfers, cards, refunds, partial
  payments, bulk payments, multi-step approvals, accounting export, or
  reconciliation.
- Provider status simulation beyond a stable in-memory status.
- Persisting provider payments in OrderOps.
- A production-grade sync pipeline.
- Auth for OrderOps itself.
- Demo timing or a fixed presentation script.

## Further Notes

The demo should make the up-front work visible: clarifying what users
do, understanding the external system, validating API behavior, and
deciding the smallest useful result. The code implementation should
come late in the demo, after those artifacts exist.
