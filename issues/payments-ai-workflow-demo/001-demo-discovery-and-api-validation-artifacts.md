# 001: Add demo discovery and API validation artifacts

Type: AFK  
UI: No  
Status: Done

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Add the prepared demo artifacts that let the live walkthrough start
from a realistic business request instead of an empty prompt. The
artifacts should include concise discovery notes, a short demo prompt
for asking AI to inspect the PaymentsHub API, and a validation checklist
for running real requests against the local PaymentsHub sandbox.

This slice is complete when a presenter can point AI at the notes and
the API docs, then ask it to produce an integration brief that
separates confirmed API behavior from assumptions.

## Acceptance criteria

- [x] Discovery notes describe the current two-system workflow and the
      desired first version: create payment, refresh payment status, and
      resend payment request.
- [x] Discovery notes stay intentionally small and avoid out-of-scope
      payment features such as refunds, bulk payments, approvals, and
      reconciliation.
- [x] A demo prompt or script tells AI to inspect the PaymentsHub API
      docs before proposing implementation.
- [x] A validation checklist covers auth failure, listing payments by
      `externalReference`, creating a payment, reading a payment by ID,
      and resending a payment request.
- [x] The artifacts explicitly state that PaymentsHub is a local demo
      sandbox standing in for an external system.
- [x] The artifacts are stored as markdown in the repo and are easy to
      reference during the live demo.

## Blocked by

None - can start immediately.
