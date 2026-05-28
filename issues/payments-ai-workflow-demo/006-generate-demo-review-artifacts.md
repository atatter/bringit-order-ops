# 006: Generate demo review artifacts

Type: AFK  
UI: No  
Status: Todo

## Parent

[013: Prepare Payments AI Workflow Demo](../013-prepare-payments-ai-workflow-demo.md)

## What to build

Add markdown artifacts that support the final part of the AI workflow
demo: reviewing what was implemented. These artifacts should make it
easy to show that AI can produce a concise implementation summary,
validation evidence, residual risks, and reviewer checklist after the
feature work is complete.

This issue does not require implementing payment functionality itself;
it prepares the review output shape and points it at the validation
commands and demo behaviors that should be checked.

## Acceptance criteria

- [ ] A review-document template captures summary, changed behavior,
      integration decisions, validation evidence, screenshots/manual
      checks, risks, and follow-up work.
- [ ] A validation evidence template lists the commands and HTTP checks
      expected for the payment demo flow.
- [ ] The templates reference the demo feature behavior: list payments,
      create payment, refresh status, and resend request.
- [ ] The artifacts reinforce that local sync, reconciliation, and real
      payment rails are out of scope.
- [ ] The artifacts are markdown files in the repo and can be generated
      or filled in during the live demo.

## Blocked by

- [003: Create a payment from order detail](003-create-payment-from-order-detail.md)
- [004: Refresh payment status from order detail](004-refresh-payment-status-from-order-detail.md)
- [005: Resend a payment request from order detail](005-resend-payment-request-from-order-detail.md)
