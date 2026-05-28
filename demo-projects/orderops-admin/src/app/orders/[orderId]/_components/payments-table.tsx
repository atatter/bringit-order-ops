"use client";

import * as React from "react";
import { CreditCard, Loader2, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/admin/copy-button";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatMoney } from "@/features/orders/money";
import type { StatusBadgeMeta } from "@/features/orders/status-meta";
import type {
  PaymentsHubPayment,
  PaymentsHubPaymentStatus,
} from "@/integrations/paymentshub";

import {
  refreshPaymentsForOrderAction,
} from "../payment-actions";

export interface PaymentsTableProps {
  orderId: string;
  orderReference: string;
  payments: PaymentsHubPayment[];
  error?: string;
}

const PAYMENTSHUB_STATUS_META: Record<
  PaymentsHubPaymentStatus,
  StatusBadgeMeta
> = {
  sent: {
    label: "Sent",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-200",
    glyph: "->",
  },
  paid: {
    label: "Paid",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200",
    glyph: "✓",
  },
  failed: {
    label: "Failed",
    className:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200",
    glyph: "!",
  },
  expired: {
    label: "Expired",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
    glyph: "...",
  },
};

export function PaymentsTable({
  orderId,
  orderReference,
  payments,
  error,
}: PaymentsTableProps) {
  const router = useRouter();
  const [pendingAction, setPendingAction] = React.useState<string | null>(null);
  const [isPending, startTransition] = React.useTransition();
  const [actionError, setActionError] = React.useState<string | undefined>();

  const busy = isPending || pendingAction !== null;

  function runAction(
    actionKey: string,
    successMessage: string,
    action: () => Promise<{ ok: true } | { ok: false; formError: string }>,
  ) {
    setActionError(undefined);
    setPendingAction(actionKey);
    startTransition(async () => {
      const result = await action();
      if (result.ok) {
        toast.success(successMessage);
        router.refresh();
      } else {
        setActionError(result.formError);
      }
      setPendingAction(null);
    });
  }

  return (
    <Card>
      <CardHeader className="gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <CardTitle className="text-base">Payments</CardTitle>
          <p className="text-muted-foreground text-sm">
            Live PaymentsHub records for {orderReference}.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy}
          onClick={() =>
            runAction("refresh", "Payment status refreshed", () =>
              refreshPaymentsForOrderAction(orderId),
            )
          }
        >
          {pendingAction === "refresh" ? (
            <Loader2 className="size-4 animate-spin" aria-hidden />
          ) : (
            <RefreshCw className="size-4" aria-hidden />
          )}
          Refresh
        </Button>
      </CardHeader>
      <CardContent>
        {(error || actionError) && (
          <div
            className="border-destructive/30 bg-destructive/10 text-destructive mb-3 rounded-md border px-3 py-2 text-sm"
            role="alert"
          >
            {actionError ?? error}
          </div>
        )}
        {payments.length === 0 ? (
          <EmptyPayments />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Payment</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Resends</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead className="min-w-[140px]">Created</TableHead>
                  <TableHead className="min-w-[140px]">Last sent</TableHead>
                  <TableHead className="min-w-[140px]">Updated</TableHead>
                  <TableHead className="min-w-[260px]">Payment URL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">{payment.id}</span>
                        <span className="text-muted-foreground text-xs">
                          {payment.customerEmail}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatMoney(payment.amountCents, payment.currency)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        meta={PAYMENTSHUB_STATUS_META[payment.status]}
                      />
                    </TableCell>
                    <TableCell className="font-mono tabular-nums">
                      {payment.resendCount}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {payment.description ?? payment.externalReference}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatTimestamp(payment.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {payment.lastSentAt ? (
                        formatTimestamp(payment.lastSentAt)
                      ) : (
                        <span className="italic">Not sent</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatTimestamp(payment.updatedAt)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          className="bg-muted/40 rounded px-1.5 py-0.5 font-mono text-xs"
                          title={payment.paymentUrl}
                        >
                          {truncateUrl(payment.paymentUrl)}
                        </span>
                        <CopyButton
                          value={payment.paymentUrl}
                          ariaLabel={`Copy payment URL for ${payment.id}`}
                        />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function EmptyPayments() {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-sm">
      <CreditCard className="size-6" aria-hidden />
      <span>No payments yet</span>
    </div>
  );
}

function truncateUrl(url: string): string {
  if (url.length <= 48) return url;
  return `${url.slice(0, 32)}…${url.slice(-12)}`;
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
