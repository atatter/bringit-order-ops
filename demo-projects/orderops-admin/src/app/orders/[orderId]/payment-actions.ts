"use server";

import { revalidatePath } from "next/cache";

import { getDatabase } from "@/db/client";
import { findOrderById } from "@/features/orders/repository";
import {
  createPaymentsHubClient,
  PaymentsHubError,
} from "@/integrations/paymentshub";

export type PaymentActionResult =
  | { ok: true }
  | { ok: false; formError: string };

export async function refreshPaymentsForOrderAction(
  orderId: string,
): Promise<PaymentActionResult> {
  const order = findOrderById(getDatabase(), orderId);
  if (!order) return { ok: false, formError: "Order not found." };

  try {
    await createPaymentsHubClient().listPaymentsByExternalReference(
      order.reference,
    );
  } catch (err) {
    return { ok: false, formError: paymentActionError(err) };
  }

  revalidatePath(`/orders/${orderId}`);
  return { ok: true };
}

function paymentActionError(err: unknown): string {
  if (err instanceof PaymentsHubError) return err.message;
  return err instanceof Error ? err.message : "Payment action failed.";
}
