import type { AppDatabase } from "./client";
import { auditEvents, orders, paymentSessions } from "./schema";
import {
  seedAuditEvents,
  seedOrders,
  seedPaymentSessions,
} from "./seed-data";

/**
 * Insert the deterministic baseline seed into an empty database.
 *
 * Idempotency is intentionally not provided: the canonical reset path is
 * `db:reset`, which drops and recreates the file. Callers using an
 * in-memory database for tests can simply re-create the database.
 */
export function seedDatabase(db: AppDatabase) {
  db.transaction((tx) => {
    tx.insert(orders).values(seedOrders).run();
    tx.insert(paymentSessions).values(seedPaymentSessions).run();
    tx.insert(auditEvents).values(seedAuditEvents).run();
  });
}
