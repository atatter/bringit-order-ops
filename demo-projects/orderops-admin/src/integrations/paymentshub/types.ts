/**
 * Provider-shaped types used by the PaymentsHub integration.
 *
 * These mirror the Stripe-shaped vocabulary the provider reports
 * (`status` ∈ `open|complete|expired|cancelled`, `paymentStatus` ∈
 * `unpaid|paid|failed`). The local `payment_sessions` table is the
 * projection of this provider-owned state and OrderOps treats it as
 * read-only in the baseline.
 */

export type PaymentsHubSessionStatus =
  | "open"
  | "complete"
  | "expired"
  | "cancelled";

export type PaymentsHubPaymentStatus = "unpaid" | "paid" | "failed";

export interface PaymentsHubSession {
  sessionId: string;
  paymentLinkId: string | null;
  orderReference: string;
  amountMinor: number;
  currency: string;
  status: PaymentsHubSessionStatus;
  paymentStatus: PaymentsHubPaymentStatus;
  paymentUrl: string;
  lastSentAt: string | null;
  expiresAt: string | null;
  createdAt: string;
  updatedAt: string;
}
