import { beforeEach, describe, expect, test } from "bun:test";
import { eq } from "drizzle-orm";
import { createDatabase, type AppDatabase } from "@/db/client";
import { runMigrations } from "@/db/migrator";
import { seedDatabase } from "@/db/seed";
import {
  auditEvents,
  orders,
  paymentSessions,
} from "@/db/schema";
import { DEMO_SUPPORT_ACTOR } from "@/features/audit/constants";
import { listAuditEventsForOrder } from "@/features/audit/repository";
import {
  OrderDeletionBlockedError,
  OrderNotFoundError,
  OrderReferenceConflictError,
  createOrderService,
  type AuditRecord,
} from "@/features/orders/service";

function freshDatabase(): AppDatabase {
  const db = createDatabase(":memory:");
  runMigrations(db);
  seedDatabase(db);
  return db;
}

describe("order application service — create", () => {
  let db: AppDatabase;
  beforeEach(() => {
    db = freshDatabase();
  });

  test("creates an order and records an audit event with the demo actor", () => {
    const service = createOrderService(db);
    const before = db.select().from(orders).all().length;
    const order = service.createOrder({
      reference: "ORD-2001",
      title: "Test create",
      customerName: "Test Customer",
      customerEmail: "test@example.com",
      totalAmount: "199.99",
      currency: "EUR",
      status: "open",
      internalNote: undefined,
    });
    expect(order.totalAmountCents).toBe(19999);
    expect(order.reference).toBe("ORD-2001");

    const all = db.select().from(orders).all();
    expect(all.length).toBe(before + 1);

    const events = listAuditEventsForOrder(db, order.id);
    expect(events.some((e) => e.eventType === "order_created")).toBe(true);
    for (const e of events) {
      if (e.eventType === "order_created") {
        expect(e.actor).toBe(DEMO_SUPPORT_ACTOR);
      }
    }
  });

  test("rejects duplicate reference", () => {
    const service = createOrderService(db);
    expect(() =>
      service.createOrder({
        reference: "ORD-1001",
        title: "Duplicate",
        customerName: "X",
        customerEmail: "x@example.com",
        totalAmount: "1",
        currency: "EUR",
        status: "open",
        internalNote: undefined,
      }),
    ).toThrow(OrderReferenceConflictError);
  });

  test("rejects invalid email", () => {
    const service = createOrderService(db);
    expect(() =>
      service.createOrder({
        reference: "ORD-3001",
        title: "Bad email",
        customerName: "X",
        // intentionally invalid for the test, cast through unknown
        customerEmail: "not-an-email",
        totalAmount: "1",
        currency: "EUR",
        status: "open",
        internalNote: undefined,
      }),
    ).toThrow();
  });
});

describe("order application service — update", () => {
  let db: AppDatabase;
  beforeEach(() => {
    db = freshDatabase();
  });

  test("updates fields and records an order_updated audit event", () => {
    const service = createOrderService(db);
    const target = db
      .select()
      .from(orders)
      .where(eq(orders.id, "ord_1001"))
      .get()!;
    const updated = service.updateOrder(target.id, {
      reference: target.reference,
      title: "Renamed retainer",
      customerName: target.customerName,
      customerEmail: target.customerEmail,
      totalAmount: "1500",
      currency: "EUR",
      status: "on_hold",
      internalNote: "Awaiting PO.",
    });
    expect(updated.title).toBe("Renamed retainer");
    expect(updated.totalAmountCents).toBe(150000);
    expect(updated.status).toBe("on_hold");

    const events = listAuditEventsForOrder(db, target.id);
    const updateEvents = events.filter((e) => e.eventType === "order_updated");
    expect(updateEvents.length).toBeGreaterThan(0);
    expect(updateEvents[updateEvents.length - 1].actor).toBe(
      DEMO_SUPPORT_ACTOR,
    );
  });

  test("does not allow status=paid through the edit schema", () => {
    const service = createOrderService(db);
    expect(() =>
      service.updateOrder("ord_1001", {
        reference: "ORD-1001",
        title: "x",
        customerName: "x",
        customerEmail: "x@example.com",
        totalAmount: "1",
        currency: "EUR",
        // @ts-expect-error — schema must reject this at runtime
        status: "paid",
        internalNote: undefined,
      }),
    ).toThrow();
  });

  test("throws OrderNotFoundError for missing orders", () => {
    const service = createOrderService(db);
    expect(() =>
      service.updateOrder("ord_missing", {
        reference: "ORD-X",
        title: "x",
        customerName: "x",
        customerEmail: "x@example.com",
        totalAmount: "1",
        currency: "EUR",
        status: "open",
        internalNote: undefined,
      }),
    ).toThrow(OrderNotFoundError);
  });
});

describe("order application service — delete", () => {
  let db: AppDatabase;
  beforeEach(() => {
    db = freshDatabase();
  });

  test("deletes a non-paid order and cascades sessions and audit events", () => {
    const captured: AuditRecord[] = [];
    const service = createOrderService(db, {
      onAudit: (rec) => captured.push(rec),
    });

    const before = db
      .select()
      .from(paymentSessions)
      .where(eq(paymentSessions.orderId, "ord_1001"))
      .all();
    expect(before.length).toBeGreaterThan(0);

    service.deleteOrder("ord_1001");

    expect(
      db.select().from(orders).where(eq(orders.id, "ord_1001")).get(),
    ).toBeUndefined();
    expect(
      db
        .select()
        .from(paymentSessions)
        .where(eq(paymentSessions.orderId, "ord_1001"))
        .all().length,
    ).toBe(0);
    expect(
      db
        .select()
        .from(auditEvents)
        .where(eq(auditEvents.orderId, "ord_1001"))
        .all().length,
    ).toBe(0);

    const deleteEvent = captured.find((e) => e.eventType === "order_deleted");
    expect(deleteEvent).toBeDefined();
    expect(deleteEvent?.actor).toBe(DEMO_SUPPORT_ACTOR);
  });

  test("blocks deletion of paid orders", () => {
    const service = createOrderService(db);
    expect(() => service.deleteOrder("ord_1004")).toThrow(
      OrderDeletionBlockedError,
    );
    // Order must still exist and unchanged
    const stillThere = db
      .select()
      .from(orders)
      .where(eq(orders.id, "ord_1004"))
      .get();
    expect(stillThere?.status).toBe("paid");
  });

  test("throws OrderNotFoundError for missing orders", () => {
    const service = createOrderService(db);
    expect(() => service.deleteOrder("ord_missing")).toThrow(
      OrderNotFoundError,
    );
  });
});
