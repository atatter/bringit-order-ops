# PaymentsHub API Validation Checklist

PaymentsHub is a local demo sandbox that stands in for an external
payment system. Start it from `demo-projects/paymentshub-mock` with
the provider token configured in the local environment:

```bash
bun src/server.ts
```

Run authenticated API requests from `demo-projects/orderops-admin`
through the helper. Do not send Authorization headers manually.

## Checks

- [ ] Read API docs:

  ```bash
  curl -fsS http://localhost:4010/openapi.yaml
  ```

- [ ] Confirm auth failure:

  ```bash
  curl -fsS -o /dev/null -w '%{http_code}' \
    'http://localhost:4010/payments?externalReference=ORD-1001'
  ```

  Expected: `401`.

- [ ] List payments by `externalReference`:

  ```bash
  bun run paymentshub:request -- GET '/payments?externalReference=ORD-1001'
  ```

- [ ] Create a payment:

  ```bash
  bun run paymentshub:request -- POST /payments \
    --body '{"externalReference":"ORD-1007","customerName":"Granite Health","customerEmail":"ap@granite.demo.orderops.local","amountCents":64500,"currency":"EUR","description":"ORD-1007: Premium support upgrade"}'
  ```

- [ ] Read the created payment by ID:

  ```bash
  bun run paymentshub:request -- GET '/payments/<payment-id>'
  ```

- [ ] Resend a payment request:

  ```bash
  bun run paymentshub:request -- POST '/payments/<payment-id>/resend'
  ```

  Expected: `resendCount`, `lastSentAt`, and `updatedAt` come from
  PaymentsHub.
