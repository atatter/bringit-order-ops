import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Order } from "@/db/schema";
import { formatMoney } from "@/features/orders/money";
import { ORDER_STATUS_META } from "@/features/orders/status-meta";

export function OrderSummary({ order }: { order: Order }) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-4 space-y-0">
        <div className="grid gap-1">
          <CardTitle className="text-base">{order.reference}</CardTitle>
          <p className="text-muted-foreground text-sm">{order.title}</p>
        </div>
        <StatusBadge meta={ORDER_STATUS_META[order.status]} />
      </CardHeader>
      <CardContent>
        <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2">
          <SummaryItem label="Customer name" value={order.customerName} />
          <SummaryItem label="Customer email" value={order.customerEmail} />
          <SummaryItem
            label="Total"
            value={
              <span className="font-mono tabular-nums">
                {formatMoney(order.totalAmountCents, order.currency)}
              </span>
            }
          />
          <SummaryItem label="Currency" value={order.currency} />
          <SummaryItem
            label="Updated"
            value={
              <time dateTime={order.updatedAt}>
                {formatTimestamp(order.updatedAt)}
              </time>
            }
          />
          <SummaryItem
            label="Created"
            value={
              <time dateTime={order.createdAt}>
                {formatTimestamp(order.createdAt)}
              </time>
            }
          />
          <div className="sm:col-span-2">
            <SummaryItem
              label="Internal note"
              value={
                order.internalNote ? (
                  <p className="whitespace-pre-line">{order.internalNote}</p>
                ) : (
                  <span className="text-muted-foreground italic">
                    No internal note
                  </span>
                )
              }
            />
          </div>
        </dl>
      </CardContent>
    </Card>
  );
}

function SummaryItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <dt className="text-muted-foreground text-xs font-medium uppercase tracking-wide">
        {label}
      </dt>
      <dd className="text-sm">{value}</dd>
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
