import openApiDocument from "../openapi.yaml" with { type: "text" };

const DEFAULT_PORT = 4010;
const DEFAULT_PAYMENTSHUB_API_TOKEN = "demo-payments-token";

export type PaymentStatus = "sent" | "paid" | "failed" | "expired";

export interface Payment {
  id: string;
  externalReference: string;
  customerName: string;
  customerEmail: string;
  amountCents: number;
  currency: string;
  description: string | null;
  status: PaymentStatus;
  paymentUrl: string;
  resendCount: number;
  lastSentAt: string | null;
  createdAt: string;
  updatedAt: string;
}

interface CreatePaymentRequest {
  externalReference?: unknown;
  customerName?: unknown;
  customerEmail?: unknown;
  amountCents?: unknown;
  currency?: unknown;
  description?: unknown;
}

interface HandlerOptions {
  token?: string;
  now?: () => string;
  nextId?: () => string;
}

export function createPaymentsHubHandler(options: HandlerOptions = {}) {
  const token = configuredToken(options.token);

  const now = options.now ?? (() => new Date().toISOString());
  const nextId = options.nextId ?? createIdGenerator();
  const payments = new Map<string, Payment>();
  const paymentRequests = new Map<string, { fingerprint: string; paymentId: string }>();

  for (const payment of seedPayments()) {
    payments.set(payment.id, payment);
  }

  return async function handle(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (request.method === "GET" && url.pathname === "/health") {
      return json({ ok: true });
    }

    if (request.method === "GET" && url.pathname === "/openapi.yaml") {
      return new Response(openApiDocument, {
        headers: { "content-type": "application/yaml; charset=utf-8" },
      });
    }

    if (!url.pathname.startsWith("/payments")) {
      return json({ error: "Not found" }, 404);
    }

    const auth = request.headers.get("authorization");
    if (auth !== `Bearer ${token}`) {
      return json({ error: "Missing or invalid bearer token" }, 401);
    }

    if (request.method === "GET" && url.pathname === "/payments") {
      const externalReference = url.searchParams.get("externalReference");
      if (!externalReference) {
        return json({ error: "externalReference is required" }, 400);
      }

      return json({
        payments: [...payments.values()].filter(
          (payment) => payment.externalReference === externalReference,
        ),
      });
    }

    if (request.method === "POST" && url.pathname === "/payments") {
      const requestId = request.headers.get("x-request-id");
      if (!requestId || requestId.trim() === "") {
        return json({ error: "X-Request-ID is required for payment creation" }, 400);
      }

      const body = await parseJson(request);
      if (!body.ok) return json({ error: body.error }, 400);

      const validation = validateCreatePayment(body.value);
      if (!validation.ok) return json({ error: validation.error }, 400);

      const fingerprint = JSON.stringify(validation.value);
      const previousRequest = paymentRequests.get(requestId);
      if (previousRequest) {
        if (previousRequest.fingerprint !== fingerprint) {
          return json(
            { error: "X-Request-ID has already been used with a different payment request" },
            409,
          );
        }

        const previousPayment = payments.get(previousRequest.paymentId);
        if (previousPayment) return json(previousPayment);
      }

      const timestamp = now();
      const id = nextId();
      const payment: Payment = {
        id,
        ...validation.value,
        status: "sent",
        paymentUrl: `https://pay.paymentshub.local/payment/${id}`,
        resendCount: 0,
        lastSentAt: timestamp,
        createdAt: timestamp,
        updatedAt: timestamp,
      };

      payments.set(payment.id, payment);
      paymentRequests.set(requestId, { fingerprint, paymentId: payment.id });
      return json(payment, 201);
    }

    const match = /^\/payments\/([^/]+)(?:\/resend)?$/.exec(url.pathname);
    if (!match) return json({ error: "Not found" }, 404);

    const paymentId = decodeURIComponent(match[1]);
    const payment = payments.get(paymentId);
    if (!payment) return json({ error: "Payment not found" }, 404);

    if (request.method === "GET" && url.pathname === `/payments/${paymentId}`) {
      return json(payment);
    }

    if (request.method === "POST" && url.pathname === `/payments/${paymentId}/resend`) {
      const timestamp = now();
      const updated: Payment = {
        ...payment,
        resendCount: payment.resendCount + 1,
        lastSentAt: timestamp,
        updatedAt: timestamp,
      };
      payments.set(paymentId, updated);
      return json(updated);
    }

    return json({ error: "Method not allowed" }, 405);
  };
}

function createIdGenerator() {
  let counter = 2000;
  return () => `ph_pay_${counter++}`;
}

function seedPayments(): Payment[] {
  return [
    {
      id: "ph_pay_1001a",
      externalReference: "ORD-1001",
      customerName: "Acme Helpdesk",
      customerEmail: "billing@acme.example.com",
      amountCents: 124900,
      currency: "EUR",
      description: "Quarterly support retainer",
      status: "sent",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1001a",
      resendCount: 0,
      lastSentAt: "2026-04-02T10:00:00.000Z",
      createdAt: "2026-04-02T09:00:00.000Z",
      updatedAt: "2026-04-02T10:00:00.000Z",
    },
    {
      id: "ph_pay_1002a",
      externalReference: "ORD-1002",
      customerName: "Beacon Logistics",
      customerEmail: "ap@beacon.demo.orderops.local",
      amountCents: 480000,
      currency: "EUR",
      description: "Annual platform license",
      status: "failed",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1002a",
      resendCount: 1,
      lastSentAt: "2026-04-03T14:00:00.000Z",
      createdAt: "2026-04-03T12:00:00.000Z",
      updatedAt: "2026-04-04T08:00:00.000Z",
    },
    {
      id: "ph_pay_1003a",
      externalReference: "ORD-1003",
      customerName: "Cinder & Co",
      customerEmail: "finance@cinder.example.com",
      amountCents: 219500,
      currency: "USD",
      description: "Implementation services",
      status: "expired",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1003a",
      resendCount: 0,
      lastSentAt: "2026-04-05T11:00:00.000Z",
      createdAt: "2026-04-05T09:00:00.000Z",
      updatedAt: "2026-04-06T23:00:00.000Z",
    },
    {
      id: "ph_pay_1004a",
      externalReference: "ORD-1004",
      customerName: "Daisy Manufacturing",
      customerEmail: "accounts@daisy.example.com",
      amountCents: 86000,
      currency: "EUR",
      description: "Onboarding workshop",
      status: "paid",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1004a",
      resendCount: 0,
      lastSentAt: "2026-04-07T10:00:00.000Z",
      createdAt: "2026-04-07T09:00:00.000Z",
      updatedAt: "2026-04-08T08:00:00.000Z",
    },
    {
      id: "ph_pay_1006a",
      externalReference: "ORD-1006",
      customerName: "Foxtrot Studios",
      customerEmail: "ops@foxtrot.example.com",
      amountCents: 142000,
      currency: "USD",
      description: "Add-on integration build",
      status: "paid",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1006a",
      resendCount: 0,
      lastSentAt: "2026-04-11T11:00:00.000Z",
      createdAt: "2026-04-11T09:00:00.000Z",
      updatedAt: "2026-04-12T09:00:00.000Z",
    },
    {
      id: "ph_pay_1008a",
      externalReference: "ORD-1008",
      customerName: "Halcyon Travel",
      customerEmail: "finance@halcyon.example.com",
      amountCents: 300000,
      currency: "EUR",
      description: "Multi-region rollout - installment 1 of 3",
      status: "paid",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1008a",
      resendCount: 0,
      lastSentAt: "2026-04-15T12:00:00.000Z",
      createdAt: "2026-04-15T09:00:00.000Z",
      updatedAt: "2026-04-16T09:00:00.000Z",
    },
    {
      id: "ph_pay_1008b",
      externalReference: "ORD-1008",
      customerName: "Halcyon Travel",
      customerEmail: "finance@halcyon.example.com",
      amountCents: 300000,
      currency: "EUR",
      description: "Multi-region rollout - installment 2 of 3",
      status: "paid",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1008b",
      resendCount: 1,
      lastSentAt: "2026-04-17T13:00:00.000Z",
      createdAt: "2026-04-17T09:00:00.000Z",
      updatedAt: "2026-04-20T09:00:00.000Z",
    },
    {
      id: "ph_pay_1008c",
      externalReference: "ORD-1008",
      customerName: "Halcyon Travel",
      customerEmail: "finance@halcyon.example.com",
      amountCents: 320000,
      currency: "EUR",
      description: "Multi-region rollout - remaining balance",
      status: "sent",
      paymentUrl: "https://pay.paymentshub.local/payment/ph_pay_1008c",
      resendCount: 0,
      lastSentAt: "2026-04-21T10:00:00.000Z",
      createdAt: "2026-04-21T09:00:00.000Z",
      updatedAt: "2026-04-21T10:00:00.000Z",
    },
  ];
}

async function parseJson(request: Request) {
  try {
    return { ok: true as const, value: (await request.json()) as CreatePaymentRequest };
  } catch {
    return { ok: false as const, error: "Request body must be valid JSON" };
  }
}

function validateCreatePayment(body: CreatePaymentRequest) {
  if (typeof body.externalReference !== "string" || body.externalReference.trim() === "") {
    return { ok: false as const, error: "externalReference is required" };
  }
  if (typeof body.customerName !== "string" || body.customerName.trim() === "") {
    return { ok: false as const, error: "customerName is required" };
  }
  if (typeof body.customerEmail !== "string" || !body.customerEmail.includes("@")) {
    return { ok: false as const, error: "customerEmail must be a valid email" };
  }
  if (!Number.isInteger(body.amountCents) || body.amountCents <= 0) {
    return { ok: false as const, error: "amountCents must be a positive integer" };
  }
  if (typeof body.currency !== "string" || !/^[A-Z]{3}$/.test(body.currency)) {
    return { ok: false as const, error: "currency must be a three-letter ISO code" };
  }
  if (body.description !== undefined && typeof body.description !== "string") {
    return { ok: false as const, error: "description must be a string" };
  }

  return {
    ok: true as const,
    value: {
      externalReference: body.externalReference,
      customerName: body.customerName,
      customerEmail: body.customerEmail,
      amountCents: body.amountCents,
      currency: body.currency,
      description: body.description ?? null,
    },
  };
}

function json(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

if (import.meta.main) {
  const port = Number(Bun.env.PORT ?? DEFAULT_PORT);
  const token = configuredToken(Bun.env.PAYMENTSHUB_API_TOKEN);

  const server = Bun.serve({
    port,
    fetch: createPaymentsHubHandler({ token }),
  });

  console.log(`PaymentsHub API listening on ${server.url}`);
}

function configuredToken(value: string | undefined): string {
  return value?.trim() || DEFAULT_PAYMENTSHUB_API_TOKEN;
}
