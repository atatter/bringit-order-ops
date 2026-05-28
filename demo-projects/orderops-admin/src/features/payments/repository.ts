import { asc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { payments, type Payment } from "@/db/schema";

/**
 * Read-only access to local payment projections. Payments are owned by
 * the external provider (PaymentsHub) and the
 * baseline UI never mutates them.
 */
export function listPaymentsForOrder(
  db: AppDatabase,
  orderId: string,
): Payment[] {
  return db
    .select()
    .from(payments)
    .where(eq(payments.orderId, orderId))
    .orderBy(asc(payments.createdAt))
    .all();
}
