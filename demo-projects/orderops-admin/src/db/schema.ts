import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const ORDER_STATUSES = [
  "open",
  "on_hold",
  "paid",
  "cancelled",
  "disputed",
] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const SESSION_STATUSES = [
  "open",
  "complete",
  "expired",
  "cancelled",
] as const;
export type SessionStatus = (typeof SESSION_STATUSES)[number];

export const PAYMENT_STATUSES = ["unpaid", "paid", "failed"] as const;
export type PaymentStatus = (typeof PAYMENT_STATUSES)[number];

export const CURRENCIES = ["EUR", "USD", "GBP"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const AUDIT_EVENT_TYPES = [
  "order_created",
  "order_updated",
  "order_deleted",
  "payment_link_created",
  "payment_link_sent",
  "payment_session_expired",
  "payment_received",
] as const;
export type AuditEventType = (typeof AUDIT_EVENT_TYPES)[number];

export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  reference: text("reference").notNull().unique(),
  title: text("title").notNull(),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull(),
  totalAmountCents: integer("total_amount_cents").notNull(),
  currency: text("currency", { enum: CURRENCIES }).notNull().default("EUR"),
  status: text("status", { enum: ORDER_STATUSES }).notNull().default("open"),
  internalNote: text("internal_note"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export const paymentSessions = sqliteTable("payment_sessions", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  provider: text("provider").notNull().default("paymentshub"),
  providerSessionId: text("provider_session_id").notNull().unique(),
  providerPaymentLinkId: text("provider_payment_link_id"),
  paymentUrl: text("payment_url").notNull(),
  amountCents: integer("amount_cents").notNull(),
  currency: text("currency", { enum: CURRENCIES }).notNull(),
  status: text("status", { enum: SESSION_STATUSES }).notNull(),
  paymentStatus: text("payment_status", { enum: PAYMENT_STATUSES }).notNull(),
  lastSentAt: text("last_sent_at"),
  expiresAt: text("expires_at"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`),
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export const auditEvents = sqliteTable("audit_events", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  actor: text("actor").notNull(),
  eventType: text("event_type", { enum: AUDIT_EVENT_TYPES }).notNull(),
  summary: text("summary").notNull(),
  metadataJson: text("metadata_json"),
  createdAt: text("created_at")
    .notNull()
    .default(sql`(current_timestamp)`),
});

export type Order = typeof orders.$inferSelect;
export type NewOrder = typeof orders.$inferInsert;
export type PaymentSession = typeof paymentSessions.$inferSelect;
export type NewPaymentSession = typeof paymentSessions.$inferInsert;
export type AuditEvent = typeof auditEvents.$inferSelect;
export type NewAuditEvent = typeof auditEvents.$inferInsert;
