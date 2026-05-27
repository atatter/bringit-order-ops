import { asc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { paymentSessions, type PaymentSession } from "@/db/schema";

/**
 * Read-only access to local payment-session projections. Payment
 * sessions are owned by the external provider (PaymentsHub) and the
 * baseline UI never mutates them.
 */
export function listPaymentSessionsForOrder(
  db: AppDatabase,
  orderId: string,
): PaymentSession[] {
  return db
    .select()
    .from(paymentSessions)
    .where(eq(paymentSessions.orderId, orderId))
    .orderBy(asc(paymentSessions.createdAt))
    .all();
}
