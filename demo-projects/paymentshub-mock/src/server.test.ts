import { describe, expect, test } from "bun:test";
import { createPaymentsHubHandler } from "./server";

const token = "demo-payments-token";

function request(path: string, init: RequestInit = {}) {
  return new Request(`http://localhost${path}`, {
    ...init,
    headers: {
      authorization: `Bearer ${token}`,
      ...(init.headers ?? {}),
    },
  });
}

describe("PaymentsHub API", () => {
  test("uses the fixed demo token by default", async () => {
    const handler = createPaymentsHubHandler();
    const response = await handler(request("/payments?externalReference=ORD-1001"));

    expect(response.status).toBe(200);
  });

  test("requires bearer auth for payments endpoints", async () => {
    const handler = createPaymentsHubHandler({ token });
    const response = await handler(new Request("http://localhost/payments"));

    expect(response.status).toBe(401);
  });

  test("serves OpenAPI docs without bearer auth", async () => {
    const handler = createPaymentsHubHandler({ token });
    const response = await handler(new Request("http://localhost/openapi.yaml"));
    const body = await response.text();

    expect(response.status).toBe(200);
    expect(body).toContain("openapi: 3.1.0");
    expect(body).toContain("name: X-Request-ID");
    expect(body).toContain("required: false");
  });

  test("lists seeded payments by external reference", async () => {
    const handler = createPaymentsHubHandler({ token });
    const response = await handler(request("/payments?externalReference=ORD-1001"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.payments).toHaveLength(1);
    expect(body.payments[0].externalReference).toBe("ORD-1001");
  });

  test("seeds paid and partial-payment demo scenarios", async () => {
    const handler = createPaymentsHubHandler({ token });

    const paidResponse = await handler(request("/payments?externalReference=ORD-1004"));
    const paidBody = await paidResponse.json();
    expect(paidBody.payments).toHaveLength(1);
    expect(paidBody.payments[0].status).toBe("paid");
    expect(paidBody.payments[0].amountCents).toBe(86000);

    const partialResponse = await handler(request("/payments?externalReference=ORD-1008"));
    const partialBody = await partialResponse.json();
    expect(partialBody.payments).toHaveLength(3);
    expect(partialBody.payments.map((payment: { status: string }) => payment.status)).toEqual([
      "paid",
      "paid",
      "sent",
    ]);
    expect(
      partialBody.payments.reduce(
        (sum: number, payment: { status: string; amountCents: number }) =>
          payment.status === "paid" ? sum + payment.amountCents : sum,
        0,
      ),
    ).toBe(600000);
  });

  test("leaves selected orders without seeded payments for empty-state demos", async () => {
    const handler = createPaymentsHubHandler({ token });
    const response = await handler(request("/payments?externalReference=ORD-1009"));
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.payments).toEqual([]);
  });

  test("creates, reads, and resends a payment", async () => {
    const handler = createPaymentsHubHandler({
      token,
      now: () => "2026-05-28T12:00:00.000Z",
      nextId: () => "ph_pay_test",
    });

    const createResponse = await handler(
      request("/payments", {
        method: "POST",
        headers: { "x-request-id": "create-payment-test" },
        body: JSON.stringify({
          externalReference: "ORD-1007",
          customerName: "Granite Health",
          customerEmail: "ap@granite.demo.orderops.local",
          amountCents: 64500,
          currency: "EUR",
          description: "Premium support upgrade",
        }),
      }),
    );
    const created = await createResponse.json();

    expect(createResponse.status).toBe(201);
    expect(created.id).toBe("ph_pay_test");
    expect(created.status).toBe("sent");

    const getResponse = await handler(request("/payments/ph_pay_test"));
    const found = await getResponse.json();
    expect(found.externalReference).toBe("ORD-1007");

    const resendResponse = await handler(
      request("/payments/ph_pay_test/resend", { method: "POST" }),
    );
    const resent = await resendResponse.json();
    expect(resent.resendCount).toBe(1);
    expect(resent.lastSentAt).toBe("2026-05-28T12:00:00.000Z");
  });

  test("requires X-Request-ID when creating a payment", async () => {
    const handler = createPaymentsHubHandler({ token });

    const response = await handler(
      request("/payments", {
        method: "POST",
        body: JSON.stringify({
          externalReference: "ORD-1007",
          customerName: "Granite Health",
          customerEmail: "ap@granite.demo.orderops.local",
          amountCents: 64500,
          currency: "EUR",
        }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(400);
    expect(body.error).toBe("X-Request-ID is required for payment creation");
  });

  test("deduplicates create payment requests with the same X-Request-ID and body", async () => {
    let idCounter = 0;
    const handler = createPaymentsHubHandler({
      token,
      now: () => "2026-05-28T12:00:00.000Z",
      nextId: () => `ph_pay_retry_${idCounter++}`,
    });
    const paymentBody = {
      externalReference: "ORD-1007",
      customerName: "Granite Health",
      customerEmail: "ap@granite.demo.orderops.local",
      amountCents: 64500,
      currency: "EUR",
      description: "Premium support upgrade",
    };

    const firstResponse = await handler(
      request("/payments", {
        method: "POST",
        headers: { "x-request-id": "retryable-create-payment" },
        body: JSON.stringify(paymentBody),
      }),
    );
    const retryResponse = await handler(
      request("/payments", {
        method: "POST",
        headers: { "x-request-id": "retryable-create-payment" },
        body: JSON.stringify(paymentBody),
      }),
    );
    const first = await firstResponse.json();
    const retry = await retryResponse.json();

    expect(firstResponse.status).toBe(201);
    expect(retryResponse.status).toBe(200);
    expect(first.id).toBe("ph_pay_retry_0");
    expect(retry.id).toBe(first.id);
  });

  test("rejects reused X-Request-ID with a different payment body", async () => {
    const handler = createPaymentsHubHandler({
      token,
      now: () => "2026-05-28T12:00:00.000Z",
      nextId: () => "ph_pay_conflict",
    });

    await handler(
      request("/payments", {
        method: "POST",
        headers: { "x-request-id": "conflicting-create-payment" },
        body: JSON.stringify({
          externalReference: "ORD-1007",
          customerName: "Granite Health",
          customerEmail: "ap@granite.demo.orderops.local",
          amountCents: 64500,
          currency: "EUR",
        }),
      }),
    );

    const response = await handler(
      request("/payments", {
        method: "POST",
        headers: { "x-request-id": "conflicting-create-payment" },
        body: JSON.stringify({
          externalReference: "ORD-1007",
          customerName: "Granite Health",
          customerEmail: "ap@granite.demo.orderops.local",
          amountCents: 70000,
          currency: "EUR",
        }),
      }),
    );
    const body = await response.json();

    expect(response.status).toBe(409);
    expect(body.error).toBe(
      "X-Request-ID has already been used with a different payment request",
    );
  });
});
