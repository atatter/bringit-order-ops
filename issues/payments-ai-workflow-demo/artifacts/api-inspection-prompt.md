# API Inspection Prompt

Use this prompt during the live demo before implementation:

```text
Inspect the local PaymentsHub API before proposing code changes.

Context:
- PaymentsHub is a local demo sandbox that stands in for an external
  payment system.
- OpenAPI docs are available from the mock provider at
  GET http://localhost:4010/openapi.yaml.
- Do not send Authorization headers manually. Use the OrderOps
  `paymentshub:request` helper for live /payments API requests;
  it injects provider auth from the local environment.
- OrderOps should use the human order reference, such as ORD-1007, as
  PaymentsHub externalReference.

Task:
1. Read the API docs.
2. Validate the API with real requests against the local sandbox.
3. Produce an integration brief that separates confirmed API behavior
   from assumptions.
4. Propose the smallest first implementation for list payments, create
   payment, refresh status, and resend payment request from the order
   detail page.

Do not propose refunds, reconciliation, webhooks, local payment
persistence, or real payment rails for this first version.
```
