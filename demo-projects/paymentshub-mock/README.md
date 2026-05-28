# PaymentsHub API

Local demo sandbox for the external payment system. It lives in this
repo so the AI workflow demo is deterministic, but it behaves like a
separate HTTP API.

## Run

```bash
bun install
bun run dev
```

The service defaults to `http://localhost:4010`.
It uses the fixed demo token `demo-payments-token` unless
`PAYMENTSHUB_API_TOKEN` is set in the environment.

## Auth

All `/payments` endpoints require:

```http
Authorization: Bearer demo-payments-token
```

## API Docs

OpenAPI docs are available at:

```text
GET /openapi.yaml
```

The main demo flow uses:

- `GET /payments?externalReference=ORD-1001`
- `POST /payments`
- `GET /payments/{paymentId}`
- `POST /payments/{paymentId}/resend`
