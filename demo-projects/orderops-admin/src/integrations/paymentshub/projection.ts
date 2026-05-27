import type { NewPaymentSession, PaymentSession } from "@/db/schema";
import type { PaymentsHubSession } from "./types";

/**
 * Map a provider-shaped session payload into the local projection
 * shape stored in `payment_sessions`. The mapping is deterministic and
 * does not invent provider-owned status values.
 */
export function projectSession(
  session: PaymentsHubSession,
  orderId: string,
  localSessionId: string,
): NewPaymentSession {
  return {
    id: localSessionId,
    orderId,
    provider: "paymentshub",
    providerSessionId: session.sessionId,
    providerPaymentLinkId: session.paymentLinkId,
    paymentUrl: session.paymentUrl,
    amountCents: session.amountMinor,
    currency: session.currency as PaymentSession["currency"],
    status: session.status,
    paymentStatus: session.paymentStatus,
    lastSentAt: session.lastSentAt,
    expiresAt: session.expiresAt,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
  };
}

/**
 * Inverse: render a stored local row back into the provider-shaped
 * view. Used by tests and by the integration client when surfacing
 * provider-shaped session data without leaking storage details.
 */
export function liftSession(row: PaymentSession): PaymentsHubSession {
  return {
    sessionId: row.providerSessionId,
    paymentLinkId: row.providerPaymentLinkId,
    orderReference: row.orderId,
    amountMinor: row.amountCents,
    currency: row.currency,
    status: row.status,
    paymentStatus: row.paymentStatus,
    paymentUrl: row.paymentUrl,
    lastSentAt: row.lastSentAt,
    expiresAt: row.expiresAt,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}
