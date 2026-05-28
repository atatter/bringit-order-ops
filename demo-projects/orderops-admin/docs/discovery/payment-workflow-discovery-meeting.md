# Payment Workflow Discovery Meeting

Date: Demo artifact
Participants: OrderOps product/engineering, support operations user

## Summary

Support manages orders in OrderOps, but payment work happens in a
separate payments platform. The user wants common payment actions
available from the OrderOps order detail page so they do not have to
switch systems during routine support work.

## Current Workflow

- Open the order in OrderOps to confirm customer, amount, currency,
  status, and order reference.
- Switch to the payments platform to search for that order's payments.
- Create payment requests, check payment status, or resend payment
  requests in the payments platform.
- Return to OrderOps to continue handling the order.

## Main Pain

- Switching systems slows down routine support work.
- Order and payment context has to be matched manually.
- Payment resend action is not visible where support is already working.

## Requested OrderOps Workflow

- See payments for an order directly on the OrderOps order detail page.
- Use the human order reference, such as `ORD-1007`, to find related
  payments.
- Create a payment request from the order detail page.
- Resend an existing payment request and show provider metadata such as
  resend count and last sent time.

## Scope Boundary

- PaymentsHub remains the payment system of record for the demo.
- OrderOps should not persist or reconcile provider payment state.
- First version is limited to list payments, create payment and resend
  payment request.
- Refunds, bulk payments, approvals, webhooks, reconciliation, and real
  payment rails are out of scope.
