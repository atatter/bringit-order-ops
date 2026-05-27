"use server";

import { revalidatePath } from "next/cache";
import { ZodError } from "zod";
import { getDatabase } from "@/db/client";
import {
  OrderDeletionBlockedError,
  OrderNotFoundError,
  OrderReferenceConflictError,
  createOrderService,
} from "@/features/orders/service";
import {
  createOrderInputSchema,
  editOrderInputSchema,
  type CreateOrderInput,
  type EditOrderInput,
} from "@/features/orders/schemas";

/**
 * Discriminated result shape returned to dialog components. We avoid
 * throwing across the Server Action boundary because dialogs need to
 * keep validation errors in-place and show server errors clearly.
 */
export type ActionResult<TInput> =
  | { ok: true }
  | {
      ok: false;
      fieldErrors?: Partial<Record<keyof TInput, string>>;
      formError?: string;
    };

function formDataToInput(formData: FormData): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of formData.entries()) {
    if (typeof v === "string") out[k] = v;
  }
  return out;
}

function zodErrorToFieldErrors<TInput>(
  err: ZodError,
): Partial<Record<keyof TInput, string>> {
  const fields: Partial<Record<keyof TInput, string>> = {};
  for (const issue of err.issues) {
    const path = issue.path[0];
    if (typeof path === "string" && !(path in fields)) {
      (fields as Record<string, string>)[path] = issue.message;
    }
  }
  return fields;
}

export async function createOrderAction(
  formData: FormData,
): Promise<ActionResult<CreateOrderInput>> {
  const raw = formDataToInput(formData);
  try {
    const parsed = createOrderInputSchema.parse(raw);
    createOrderService(getDatabase()).createOrder(parsed);
  } catch (err) {
    if (err instanceof ZodError) {
      return {
        ok: false,
        fieldErrors: zodErrorToFieldErrors<CreateOrderInput>(err),
      };
    }
    if (err instanceof OrderReferenceConflictError) {
      return { ok: false, fieldErrors: { reference: err.message } };
    }
    return {
      ok: false,
      formError:
        err instanceof Error ? err.message : "Failed to create order.",
    };
  }
  revalidatePath("/orders");
  return { ok: true };
}

export async function updateOrderAction(
  orderId: string,
  formData: FormData,
): Promise<ActionResult<EditOrderInput>> {
  const raw = formDataToInput(formData);
  try {
    const parsed = editOrderInputSchema.parse(raw);
    createOrderService(getDatabase()).updateOrder(orderId, parsed);
  } catch (err) {
    if (err instanceof ZodError) {
      return {
        ok: false,
        fieldErrors: zodErrorToFieldErrors<EditOrderInput>(err),
      };
    }
    if (err instanceof OrderReferenceConflictError) {
      return { ok: false, fieldErrors: { reference: err.message } };
    }
    if (err instanceof OrderNotFoundError) {
      return { ok: false, formError: err.message };
    }
    return {
      ok: false,
      formError:
        err instanceof Error ? err.message : "Failed to update order.",
    };
  }
  revalidatePath("/orders");
  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}

export async function deleteOrderAction(orderId: string): Promise<
  | { ok: true }
  | { ok: false; formError: string }
> {
  try {
    createOrderService(getDatabase()).deleteOrder(orderId);
  } catch (err) {
    if (err instanceof OrderDeletionBlockedError) {
      return { ok: false, formError: err.message };
    }
    if (err instanceof OrderNotFoundError) {
      return { ok: false, formError: err.message };
    }
    return {
      ok: false,
      formError:
        err instanceof Error ? err.message : "Failed to delete order.",
    };
  }
  revalidatePath("/orders");
  return { ok: true };
}
