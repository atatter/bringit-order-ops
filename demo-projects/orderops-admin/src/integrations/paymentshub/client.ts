import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { paymentSessions } from "@/db/schema";
import { liftSession } from "./projection";
import type { PaymentsHubSession } from "./types";

/**
 * Read-only PaymentsHub integration client.
 *
 * PaymentsHub is the internal provider-wrapper boundary. It runs
 * in-process as part of the modular monolith (no separate HTTP service)
 * and exposes only the read/model behavior the baseline needs. Write
 * capabilities will be added by task-specific work later, never by the
 * baseline.
 */
export interface PaymentsHubClient {
  /** Return provider-shaped sessions for an order, sorted by created time. */
  listSessionsForOrder(orderId: string): PaymentsHubSession[];
  /** Look up a single provider-shaped session by its provider session id. */
  getSessionByProviderId(
    providerSessionId: string,
  ): PaymentsHubSession | undefined;
}

export function createPaymentsHubClient(db: AppDatabase): PaymentsHubClient {
  return {
    listSessionsForOrder(orderId) {
      const rows = db
        .select()
        .from(paymentSessions)
        .where(eq(paymentSessions.orderId, orderId))
        .all();
      return rows
        .map(liftSession)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    },
    getSessionByProviderId(providerSessionId) {
      const row = db
        .select()
        .from(paymentSessions)
        .where(eq(paymentSessions.providerSessionId, providerSessionId))
        .get();
      return row ? liftSession(row) : undefined;
    },
  };
}
