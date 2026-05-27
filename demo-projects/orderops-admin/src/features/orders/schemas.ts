import { z } from "zod";
import { CURRENCIES, ORDER_STATUSES } from "@/db/schema";

/**
 * Statuses that the normal edit form can set. `paid` is set only by
 * payment flows, not by manual edits.
 */
export const EDITABLE_ORDER_STATUSES = [
  "open",
  "on_hold",
  "cancelled",
  "disputed",
] as const;
export type EditableOrderStatus = (typeof EDITABLE_ORDER_STATUSES)[number];

const referenceField = z
  .string()
  .trim()
  .min(1, "Order reference is required.")
  .max(64, "Order reference is too long.");
const titleField = z
  .string()
  .trim()
  .min(1, "Title is required.")
  .max(120, "Title is too long.");
const customerNameField = z
  .string()
  .trim()
  .min(1, "Customer name is required.")
  .max(120, "Customer name is too long.");
const customerEmailField = z
  .string()
  .trim()
  .email("Customer email must be a valid email address.")
  .max(254, "Customer email is too long.");
const amountField = z
  .string()
  .trim()
  .regex(
    /^\d+([.,]\d{1,2})?$/,
    "Amount must be a non-negative number with up to two decimal places.",
  );
const currencyField = z.enum(CURRENCIES).default("EUR");
const internalNoteField = z
  .string()
  .trim()
  .max(2000, "Internal note is too long.")
  .optional()
  .or(z.literal("").transform(() => undefined));

export const createOrderInputSchema = z.object({
  reference: referenceField,
  title: titleField,
  customerName: customerNameField,
  customerEmail: customerEmailField,
  totalAmount: amountField,
  currency: currencyField,
  status: z.enum(EDITABLE_ORDER_STATUSES).default("open"),
  internalNote: internalNoteField,
});
export type CreateOrderInput = z.infer<typeof createOrderInputSchema>;

export const editOrderInputSchema = z.object({
  reference: referenceField,
  title: titleField,
  customerName: customerNameField,
  customerEmail: customerEmailField,
  totalAmount: amountField,
  currency: currencyField,
  status: z.enum(EDITABLE_ORDER_STATUSES),
  internalNote: internalNoteField,
});
export type EditOrderInput = z.infer<typeof editOrderInputSchema>;

export const orderStatusSchema = z.enum(ORDER_STATUSES);
