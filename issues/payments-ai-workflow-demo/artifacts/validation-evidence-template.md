# Payments Demo Validation Evidence

Fill this in at the end of the live demo.

## Environment

- OrderOps URL:
- PaymentsHub URL:
- PaymentsHub token source:
- Date:

## Automated checks

| Command | Directory | Result | Notes |
|---|---|---|---|
| `bun run lint` | `demo-projects/orderops-admin` |  |  |
| `bun run typecheck` | `demo-projects/orderops-admin` |  |  |
| `bun test` | `demo-projects/orderops-admin` |  |  |
| `bun run build` | `demo-projects/orderops-admin` |  |  |
| `bun run db:reset` | `demo-projects/orderops-admin` |  |  |
| `bun test` | `demo-projects/paymentshub-mock` |  |  |

## HTTP checks

| Behavior | Command or URL | Result | Notes |
|---|---|---|---|
| OpenAPI docs | `GET /openapi.yaml` |  |  |
| Auth failure | `GET /payments?externalReference=ORD-1001` without token |  | Expected `401` |
| List payments | `GET /payments?externalReference=ORD-1001` |  |  |
| Create payment | `POST /payments` |  |  |
| Read payment | `GET /payments/{paymentId}` |  |  |
| Resend request | `POST /payments/{paymentId}/resend` |  |  |

## UI checks

| Behavior | Result | Evidence |
|---|---|---|
| List payments on order detail |  |  |
| Empty payments state |  |  |
| Scoped provider error |  |  |
| Create payment |  |  |
| Refresh status |  |  |
| Resend payment request |  |  |

## Out-of-scope confirmation

- [ ] No local provider-payment persistence was added for the live
      PaymentsHub flow.
- [ ] No sync pipeline or reconciliation flow was added.
- [ ] No real payment rails or real credentials were introduced.
