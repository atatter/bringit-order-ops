import { describe, expect, test } from "bun:test";
import {
  createPaymentsHubClient,
  PaymentsHubError,
  type PaymentsHubPayment,
} from "@/integrations/paymentshub";

const samplePayment: PaymentsHubPayment = {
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
};

function response(body: unknown, status = 200): Response {
  return Response.json(body, { status });
}

function requestRecorder(
  handler: (request: Request) => Response | Promise<Response>,
) {
  const requests: Request[] = [];
  const fetchImpl = async (input: string | URL | Request, init?: RequestInit) => {
    const request = new Request(input, init);
    requests.push(request);
    return handler(request);
  };
  return { requests, fetchImpl };
}

describe("paymentshub HTTP client", () => {
  test("lists provider payments by external reference with bearer auth", async () => {
    const { requests, fetchImpl } = requestRecorder((request) => {
      expect(request.url).toBe(
        "http://payments.test/payments?externalReference=ORD-1001",
      );
      expect(request.headers.get("authorization")).toBe("Bearer test-token");
      return response({ payments: [samplePayment] });
    });
    const client = createPaymentsHubClient({
      baseUrl: "http://payments.test/",
      token: "test-token",
      fetch: fetchImpl,
    });

    const payments = await client.listPaymentsByExternalReference("ORD-1001");

    expect(requests).toHaveLength(1);
    expect(payments).toEqual([samplePayment]);
  });

  test("uses the fixed demo token when no environment token is set", async () => {
    const originalToken = process.env.PAYMENTSHUB_API_TOKEN;
    delete process.env.PAYMENTSHUB_API_TOKEN;
    const { requests, fetchImpl } = requestRecorder(() =>
      response({ payments: [] }),
    );

    try {
      const client = createPaymentsHubClient({
        baseUrl: "http://payments.test",
        fetch: fetchImpl,
      });

      await client.listPaymentsByExternalReference("ORD-1001");
    } finally {
      if (originalToken === undefined) {
        delete process.env.PAYMENTSHUB_API_TOKEN;
      } else {
        process.env.PAYMENTSHUB_API_TOKEN = originalToken;
      }
    }

    expect(requests[0].headers.get("authorization")).toBe(
      "Bearer demo-payments-token",
    );
  });

  test("returns an empty list when PaymentsHub has no matching payments", async () => {
    const { fetchImpl } = requestRecorder(() => response({ payments: [] }));
    const client = createPaymentsHubClient({
      baseUrl: "http://payments.test",
      token: "test-token",
      fetch: fetchImpl,
    });

    await expect(
      client.listPaymentsByExternalReference("ORD-1009"),
    ).resolves.toEqual([]);
  });

  test("surfaces unauthorized and provider failures as scoped errors", async () => {
    const { fetchImpl } = requestRecorder(() =>
      response({ error: "Missing or invalid bearer token" }, 401),
    );
    const client = createPaymentsHubClient({
      baseUrl: "http://payments.test",
      token: "bad-token",
      fetch: fetchImpl,
    });

    try {
      await client.listPaymentsByExternalReference("ORD-1001");
      throw new Error("Expected request to fail");
    } catch (err) {
      expect(err).toBeInstanceOf(PaymentsHubError);
      expect((err as PaymentsHubError).status).toBe(401);
      expect((err as Error).message).toContain("Missing or invalid");
    }
  });

  test("does not expose write methods in the OrderOps baseline", () => {
    const { fetchImpl } = requestRecorder(() => response({ payments: [] }));
    const client = createPaymentsHubClient({
      baseUrl: "http://payments.test",
      token: "test-token",
      fetch: fetchImpl,
    });

    expect("createPayment" in client).toBe(false);
    expect("resendPaymentRequest" in client).toBe(false);
  });
});
