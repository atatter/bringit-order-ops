import Link from "next/link";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { StatusBadge } from "@/components/admin/status-badge";
import { formatMoney } from "@/features/orders/money";
import type {
  EditableOrderStatus,
} from "@/features/orders/schemas";
import { ORDER_STATUS_META } from "@/features/orders/status-meta";
import { formatCents } from "@/features/orders/money";
import type { Order } from "@/db/schema";
import { OrderRowActions } from "./order-row-actions";

export interface OrdersTableProps {
  orders: Order[];
}

function statusToEditable(
  status: Order["status"],
): EditableOrderStatus | undefined {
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

export function OrdersTable({ orders }: OrdersTableProps) {
  if (orders.length === 0) {
    return null; // Caller renders the appropriate empty state.
  }
  return (
    <div className="relative overflow-x-auto rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="min-w-[200px]">Order</TableHead>
            <TableHead className="min-w-[180px]">Customer</TableHead>
            <TableHead className="text-right">Total</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="min-w-[160px]">Updated</TableHead>
            <TableHead className="w-12" aria-label="Row actions" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const detailHref = `/orders/${order.id}`;
            const editableStatus = statusToEditable(order.status);
            return (
              <TableRow key={order.id} className="group">
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <Link
                      href={detailHref}
                      className="font-medium hover:underline focus:underline focus:outline-none"
                    >
                      {order.reference}
                    </Link>
                    <span className="text-muted-foreground line-clamp-1 text-xs">
                      {order.title}
                    </span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col gap-0.5">
                    <span className="line-clamp-1">{order.customerName}</span>
                    <span className="text-muted-foreground line-clamp-1 text-xs">
                      {order.customerEmail}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="text-right font-mono tabular-nums">
                  {formatMoney(order.totalAmountCents, order.currency)}
                </TableCell>
                <TableCell>
                  <StatusBadge meta={ORDER_STATUS_META[order.status]} />
                </TableCell>
                <TableCell className="text-muted-foreground text-sm">
                  <time dateTime={order.updatedAt}>
                    {formatTimestamp(order.updatedAt)}
                  </time>
                </TableCell>
                <TableCell className="text-right">
                  <OrderRowActions
                    orderId={order.id}
                    orderReference={order.reference}
                    detailHref={detailHref}
                    isPaid={order.status === "paid"}
                    defaults={{
                      reference: order.reference,
                      title: order.title,
                      customerName: order.customerName,
                      customerEmail: order.customerEmail,
                      totalAmount: formatCents(order.totalAmountCents),
                      currency: order.currency,
                      status: editableStatus,
                      internalNote: order.internalNote ?? undefined,
                    }}
                  />
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}

function formatTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}
