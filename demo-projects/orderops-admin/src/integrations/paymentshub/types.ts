export type PaymentsHubPaymentStatus = "sent" | "paid" | "failed" | "expired";

export interface PaymentsHubPayment {
  id: string;
  externalReference: string;
  customerName: string;
  customerEmail: string;
  amountCents: number;
  currency: string;
  description: string | null;
  status: PaymentsHubPaymentStatus;
  paymentUrl: string;
  resendCount: number;
  lastSentAt: string | null;
  createdAt: string;
  updatedAt: string;
}
