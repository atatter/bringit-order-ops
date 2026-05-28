import type { PaymentsHubPayment } from "./types";

const DEFAULT_PAYMENTSHUB_BASE_URL = "http://localhost:4010";
const DEFAULT_PAYMENTSHUB_API_TOKEN = "demo-payments-token";

type FetchLike = (
  input: string | URL | Request,
  init?: RequestInit,
) => Promise<Response>;

export interface PaymentsHubClient {
  listPaymentsByExternalReference(
    externalReference: string,
  ): Promise<PaymentsHubPayment[]>;
}

export interface PaymentsHubClientOptions {
  baseUrl?: string;
  token?: string;
  fetch?: FetchLike;
}

export class PaymentsHubError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "PaymentsHubError";
  }
}

interface ListPaymentsResponse {
  payments: PaymentsHubPayment[];
}

export function createPaymentsHubClient(
  options: PaymentsHubClientOptions = {},
): PaymentsHubClient {
  const baseUrl = normalizeBaseUrl(
    options.baseUrl ??
      process.env.PAYMENTSHUB_BASE_URL ??
      DEFAULT_PAYMENTSHUB_BASE_URL,
  );
  const token = configuredToken(
    options.token ?? process.env.PAYMENTSHUB_API_TOKEN,
  );

  const fetchImpl = options.fetch ?? fetch;

  async function request<T>(
    path: string,
    init: RequestInit = {},
    expectedStatus = 200,
  ): Promise<T> {
    const headers = new Headers(init.headers);
    headers.set("authorization", `Bearer ${token}`);
    if (init.body && !headers.has("content-type")) {
      headers.set("content-type", "application/json");
    }

    let response: Response;
    try {
      response = await fetchImpl(`${baseUrl}${path}`, {
        ...init,
        headers,
        cache: "no-store",
      });
    } catch (err) {
      throw new PaymentsHubError(
        err instanceof Error
          ? `PaymentsHub request failed: ${err.message}`
          : "PaymentsHub request failed.",
      );
    }

    if (response.status !== expectedStatus) {
      throw new PaymentsHubError(
        await errorMessage(response),
        response.status,
      );
    }

    return (await response.json()) as T;
  }

  return {
    async listPaymentsByExternalReference(externalReference) {
      const result = await request<ListPaymentsResponse>(
        `/payments?externalReference=${encodeURIComponent(externalReference)}`,
      );
      return result.payments.sort((a, b) =>
        a.createdAt.localeCompare(b.createdAt),
      );
    },
  };
}

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

function configuredToken(value: string | undefined): string {
  return value?.trim() || DEFAULT_PAYMENTSHUB_API_TOKEN;
}

async function errorMessage(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as { error?: unknown };
    if (typeof body.error === "string" && body.error.trim() !== "") {
      return `PaymentsHub returned ${response.status}: ${body.error}`;
    }
  } catch {
    // Fall through to the generic status message.
  }
  return `PaymentsHub returned ${response.status}.`;
}
