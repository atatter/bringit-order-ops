import { describe, expect, test } from "bun:test";
import { createDatabase } from "@/db/client";
import { runMigrations } from "@/db/migrator";
import { seedDatabase } from "@/db/seed";
import {
  seedAuditEvents,
  seedOrders,
  seedPaymentSessions,
} from "@/db/seed-data";
import { auditEvents, orders, paymentSessions } from "@/db/schema";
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

    const sessions = db.select().from(paymentSessions).all();
    expect(sessions.length).toBe(seedPaymentSessions.length);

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

  test("covers every required payment-session shape", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const sessionStates = new Set(
      db
        .select({ status: paymentSessions.status })
        .from(paymentSessions)
        .all()
        .map((r) => r.status),
    );
    const paymentStates = new Set(
      db
        .select({ paymentStatus: paymentSessions.paymentStatus })
        .from(paymentSessions)
        .all()
        .map((r) => r.paymentStatus),
    );
    expect(sessionStates.has("open")).toBe(true);
    expect(sessionStates.has("complete")).toBe(true);
    expect(sessionStates.has("expired")).toBe(true);
    expect(sessionStates.has("cancelled")).toBe(true);
    expect(paymentStates.has("paid")).toBe(true);
    expect(paymentStates.has("failed")).toBe(true);
    expect(paymentStates.has("unpaid")).toBe(true);
  });

  test("does not seed multiple open unpaid sessions per order", () => {
    const db = freshDatabase();
    seedDatabase(db);
    const sessions = db.select().from(paymentSessions).all();
    const openByOrder = new Map<string, number>();
    for (const s of sessions) {
      if (s.status === "open" && s.paymentStatus === "unpaid") {
        openByOrder.set(s.orderId, (openByOrder.get(s.orderId) ?? 0) + 1);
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
      .select({ url: paymentSessions.paymentUrl })
      .from(paymentSessions)
      .all();
    for (const { url } of rows) {
      expect(url.startsWith("https://pay.paymentshub.local/")).toBe(true);
    }
  });

  test("cascade delete removes related sessions and audit events", () => {
    const db = freshDatabase();
    seedDatabase(db);
    db.delete(orders).where(eq(orders.id, "ord_1008")).run();
    const remainingSessions = db
      .select()
      .from(paymentSessions)
      .where(eq(paymentSessions.orderId, "ord_1008"))
      .all();
    const remainingEvents = db
      .select()
      .from(auditEvents)
      .where(eq(auditEvents.orderId, "ord_1008"))
      .all();
    expect(remainingSessions.length).toBe(0);
    expect(remainingEvents.length).toBe(0);
  });
});
