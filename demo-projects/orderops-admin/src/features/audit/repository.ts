import { asc, eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { auditEvents, type AuditEvent } from "@/db/schema";

export function listAuditEventsForOrder(
  db: AppDatabase,
  orderId: string,
): AuditEvent[] {
  return db
    .select()
    .from(auditEvents)
    .where(eq(auditEvents.orderId, orderId))
    .orderBy(asc(auditEvents.createdAt))
    .all();
}
