import { describe, expect, test } from "bun:test";
import { createDatabase } from "@/db/client";
import { runMigrations } from "@/db/migrator";
import { seedDatabase } from "@/db/seed";
import {
  seedAuditEvents,
  seedOrders,
  seedPayments,
} from "@/db/seed-data";
import { auditEvents, orders, payments as paymentsTable } from "@/db/schema";
import { eq } from "drizzle-orm";

function freshDatabase() {
  const db = createDatabase(":memory:");
  runMigrations(db);
  return db;
}

describe("seed data", () => {
  test("loads into an isolated in-memory database", () => {
    const db = freshDatabase();
    seedDatabase(db);

    const allOrders = db.select().from(orders).all();
    expect(allOrders.length).toBe(seedOrders.length);
    expect(allOrders.length).toBeGreaterThanOrEqual(8);
    expect(allOrders.length).toBeLessThanOrEqual(10);

    const seededPayments = db.select().from(paymentsTable).all();
    expect(seededPayments.length).toBe(seedPayments.length);

    const events = db.select().from(auditEvents).all();
    expect(events.length).toBe(seedAuditEvents.length);
  });

  test("covers every required order status", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const statuses = new Set(
      db
        .select({ status: orders.status })
        .from(orders)
        .all()
        .map((r) => r.status),
    );
    for (const s of ["open", "paid", "cancelled", "disputed", "on_hold"]) {
      expect(statuses.has(s as never)).toBe(true);
    }
  });

  test("covers every required payment shape", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const lifecycleStates = new Set(
      db
        .select({ status: paymentsTable.status })
        .from(paymentsTable)
        .all()
        .map((r) => r.status),
    );
    const paymentStates = new Set(
      db
        .select({ paymentStatus: paymentsTable.paymentStatus })
        .from(paymentsTable)
        .all()
        .map((r) => r.paymentStatus),
    );
    expect(lifecycleStates.has("open")).toBe(true);
    expect(lifecycleStates.has("complete")).toBe(true);
    expect(lifecycleStates.has("expired")).toBe(true);
    expect(lifecycleStates.has("cancelled")).toBe(true);
    expect(paymentStates.has("paid")).toBe(true);
    expect(paymentStates.has("failed")).toBe(true);
    expect(paymentStates.has("unpaid")).toBe(true);
  });

  test("does not seed multiple open unpaid payments per order", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const seededPayments = db.select().from(paymentsTable).all();
    const openByOrder = new Map<string, number>();
    for (const payment of seededPayments) {
      if (payment.status === "open" && payment.paymentStatus === "unpaid") {
        openByOrder.set(payment.orderId, (openByOrder.get(payment.orderId) ?? 0) + 1);
      }
    }
    for (const [, count] of openByOrder) {
      expect(count).toBeLessThanOrEqual(1);
    }
  });

  test("uses demo customer email domains only", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const rows = db.select({ email: orders.customerEmail }).from(orders).all();
    for (const { email } of rows) {
      expect(/@(.+\.)?(example\.com|demo\.orderops\.local)$/.test(email)).toBe(
        true,
      );
    }
  });

  test("payment URLs point to fake paymentshub domain", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const rows = db
      .select({ url: paymentsTable.paymentUrl })
      .from(paymentsTable)
      .all();
    for (const { url } of rows) {
      expect(url.startsWith("https://pay.paymentshub.local/")).toBe(true);
    }
  });

  test("cascade delete removes related payments and audit events", () => {
    const db = freshDatabase();
    seedDatabase(db);
    db.delete(orders).where(eq(orders.id, "ord_1008")).run();
    const remainingPayments = db
      .select()
      .from(paymentsTable)
      .where(eq(paymentsTable.orderId, "ord_1008"))
      .all();
    const remainingEvents = db
      .select()
      .from(auditEvents)
      .where(eq(auditEvents.orderId, "ord_1008"))
      .all();
    expect(remainingPayments.length).toBe(0);
    expect(remainingEvents.length).toBe(0);
  });
});
