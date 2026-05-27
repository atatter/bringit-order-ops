import { eq } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { orders, type Order, type AuditEventType } from "@/db/schema";
import { DEMO_SUPPORT_ACTOR } from "@/features/audit/constants";
import { createAuditWriter } from "@/features/audit/service";
import { newOrderId } from "./ids";
import { parseAmountToCents } from "./money";
import {
  createOrderInputSchema,
  editOrderInputSchema,
  type CreateOrderInput,
  type EditOrderInput,
} from "./schemas";

export class OrderNotFoundError extends Error {
  constructor(orderId: string) {
    super(`Order not found: ${orderId}`);
    this.name = "OrderNotFoundError";
  }
}

export class OrderDeletionBlockedError extends Error {
  constructor(orderId: string) {
    super(
      `Order ${orderId} cannot be deleted because it is paid. Paid orders require a different workflow.`,
    );
    this.name = "OrderDeletionBlockedError";
  }
}

export class OrderReferenceConflictError extends Error {
  constructor(reference: string) {
    super(`An order with reference "${reference}" already exists.`);
    this.name = "OrderReferenceConflictError";
  }
}

export interface OrderApplicationService {
  createOrder(input: CreateOrderInput, actor?: string): Order;
  updateOrder(orderId: string, input: EditOrderInput, actor?: string): Order;
  deleteOrder(orderId: string, actor?: string): void;
}

export interface AuditRecord {
  orderId: string;
  actor: string;
  eventType: AuditEventType;
  summary: string;
  metadata?: Record<string, unknown> | null;
  at?: string;
}

interface ServiceOptions {
  /** Override clock for deterministic tests. */
  now?: () => Date;
  /** Override id factory for deterministic tests. */
  generateOrderId?: () => string;
  /**
   * Observer for audit events created by the service. Useful in tests
   * because order deletion cascades audit_events along with the order.
   */
  onAudit?: (record: AuditRecord) => void;
}

export function createOrderService(
  db: AppDatabase,
  options: ServiceOptions = {},
): OrderApplicationService {
  const now = options.now ?? (() => new Date());
  const makeOrderId = options.generateOrderId ?? newOrderId;
  const wrapAudit = (inner: ReturnType<typeof createAuditWriter>) => ({
    record(input: AuditRecord) {
      inner.record(input);
      options.onAudit?.(input);
    },
  });

  function load(orderId: string): Order {
    const order = db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .get();
    if (!order) throw new OrderNotFoundError(orderId);
    return order;
  }

  function referenceTaken(reference: string, ignoreId?: string): boolean {
    const existing = db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.reference, reference))
      .get();
    if (!existing) return false;
    return existing.id !== ignoreId;
  }

  return {
    createOrder(rawInput, actor = DEMO_SUPPORT_ACTOR) {
      const input = createOrderInputSchema.parse(rawInput);
      const totalAmountCents = parseAmountToCents(input.totalAmount);
      if (referenceTaken(input.reference)) {
        throw new OrderReferenceConflictError(input.reference);
      }
      const id = makeOrderId();
      const timestamp = now().toISOString();

      return db.transaction((tx) => {
        const txAudit = wrapAudit(createAuditWriter(tx));
        const [order] = tx
          .insert(orders)
          .values({
            id,
            reference: input.reference,
            title: input.title,
            customerName: input.customerName,
            customerEmail: input.customerEmail,
            totalAmountCents,
            currency: input.currency,
            status: input.status,
            internalNote: input.internalNote ?? null,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
          .returning()
          .all();

        txAudit.record({
          orderId: order.id,
          actor,
          eventType: "order_created",
          summary: `Order ${order.reference} created.`,
          metadata: {
            reference: order.reference,
            status: order.status,
            totalAmountCents: order.totalAmountCents,
            currency: order.currency,
          },
          at: timestamp,
        });
        return order;
      });
    },

    updateOrder(orderId, rawInput, actor = DEMO_SUPPORT_ACTOR) {
      const input = editOrderInputSchema.parse(rawInput);
      const totalAmountCents = parseAmountToCents(input.totalAmount);
      const timestamp = now().toISOString();

      return db.transaction((tx) => {
        const txAudit = wrapAudit(createAuditWriter(tx));
        const before = tx
          .select()
          .from(orders)
          .where(eq(orders.id, orderId))
          .get();
        if (!before) throw new OrderNotFoundError(orderId);

        if (
          input.reference !== before.reference &&
          tx
            .select({ id: orders.id })
            .from(orders)
            .where(eq(orders.reference, input.reference))
            .get()
        ) {
          throw new OrderReferenceConflictError(input.reference);
        }

        const [after] = tx
          .update(orders)
          .set({
            reference: input.reference,
            title: input.title,
            customerName: input.customerName,
            customerEmail: input.customerEmail,
            totalAmountCents,
            currency: input.currency,
            status: input.status,
            internalNote: input.internalNote ?? null,
            updatedAt: timestamp,
          })
          .where(eq(orders.id, orderId))
          .returning()
          .all();

        txAudit.record({
          orderId: after.id,
          actor,
          eventType: "order_updated",
          summary: `Order ${after.reference} updated.`,
          metadata: {
            before: {
              reference: before.reference,
              title: before.title,
              customerName: before.customerName,
              customerEmail: before.customerEmail,
              totalAmountCents: before.totalAmountCents,
              currency: before.currency,
              status: before.status,
              internalNote: before.internalNote,
            },
            after: {
              reference: after.reference,
              title: after.title,
              customerName: after.customerName,
              customerEmail: after.customerEmail,
              totalAmountCents: after.totalAmountCents,
              currency: after.currency,
              status: after.status,
              internalNote: after.internalNote,
            },
          },
          at: timestamp,
        });
        return after;
      });
    },

    deleteOrder(orderId, actor = DEMO_SUPPORT_ACTOR) {
      const existing = load(orderId);
      if (existing.status === "paid") {
        throw new OrderDeletionBlockedError(orderId);
      }
      const timestamp = now().toISOString();
      db.transaction((tx) => {
        const txAudit = wrapAudit(createAuditWriter(tx));
        // Audit event must be inserted before the FK cascade deletes the
        // order row, but the seed shows we keep audit lineage with the order;
        // baseline policy is to cascade-delete the audit trail with the
        // order, so we record the deletion in metadata for forensic value
        // only and then drop the parent row.
        txAudit.record({
          orderId: existing.id,
          actor,
          eventType: "order_deleted",
          summary: `Order ${existing.reference} deleted.`,
          metadata: {
            reference: existing.reference,
            status: existing.status,
            totalAmountCents: existing.totalAmountCents,
            currency: existing.currency,
          },
          at: timestamp,
        });
        tx.delete(orders).where(eq(orders.id, orderId)).run();
      });
      // Note: the audit event is recorded inside the transaction but
      // cascade-deletes with the order row, by design (PRD: compliance
      // retention is out of scope for the demo baseline). Callers that
      // need to assert the event was created in tests can supply an
      // `onAudit` observer through service options.
    },
  };
}
