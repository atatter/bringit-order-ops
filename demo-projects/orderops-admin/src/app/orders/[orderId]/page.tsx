import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { getDatabase } from "@/db/client";
import { listAuditEventsForOrder } from "@/features/audit/repository";
import { listPaymentSessionsForOrder } from "@/features/payment-sessions/repository";
import { findOrderById } from "@/features/orders/repository";
import { formatCents } from "@/features/orders/money";
import type { EditableOrderStatus } from "@/features/orders/schemas";
import type { Order } from "@/db/schema";

import { AuditTimeline } from "./_components/audit-timeline";
import { OrderDetailActions } from "./_components/order-detail-actions";
import { OrderSummary } from "./_components/order-summary";
import { PaymentSessionsTable } from "./_components/payment-sessions-table";

export const dynamic = "force-dynamic";

interface OrderDetailPageProps {
  params: Promise<{ orderId: string }>;
}

function toEditable(status: Order["status"]): EditableOrderStatus | undefined {
  switch (status) {
    case "open":
    case "on_hold":
    case "cancelled":
    case "disputed":
      return status;
    default:
      return undefined;
  }
}

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { orderId } = await params;
  const db = getDatabase();
  const order = findOrderById(db, orderId);
  if (!order) notFound();

  const sessions = listPaymentSessionsForOrder(db, order.id);
  const events = listAuditEventsForOrder(db, order.id);

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Orders", href: "/orders" },
        { label: order.reference },
      ]}
      headerActions={
        <OrderDetailActions
          orderId={order.id}
          orderReference={order.reference}
          isPaid={order.status === "paid"}
          defaults={{
            reference: order.reference,
            title: order.title,
            customerName: order.customerName,
            customerEmail: order.customerEmail,
            totalAmount: formatCents(order.totalAmountCents),
            currency: order.currency,
            status: toEditable(order.status),
            internalNote: order.internalNote ?? undefined,
          }}
        />
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            render={<Link href="/orders" />}
            className="text-muted-foreground -ml-2"
          >
            <ChevronLeft className="size-4" aria-hidden /> Back to orders
          </Button>
        </div>
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="flex flex-col gap-4 lg:col-span-2">
            <OrderSummary order={order} />
            <PaymentSessionsTable sessions={sessions} />
          </div>
          <div className="lg:col-span-1">
            <AuditTimeline events={events} />
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
