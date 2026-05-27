import { CreditCard } from "lucide-react";

import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/admin/copy-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { PaymentSession } from "@/db/schema";
import { formatMoney } from "@/features/orders/money";
import {
  PAYMENT_STATUS_META,
  SESSION_STATUS_META,
} from "@/features/orders/status-meta";

export interface PaymentSessionsTableProps {
  sessions: PaymentSession[];
}

export function PaymentSessionsTable({ sessions }: PaymentSessionsTableProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Payment sessions</CardTitle>
        <p className="text-muted-foreground text-sm">
          Read-only projection of PaymentsHub provider state.
        </p>
      </CardHeader>
      <CardContent>
        {sessions.length === 0 ? (
          <EmptySessions />
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="min-w-[160px]">Session</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Session status</TableHead>
                  <TableHead>Payment status</TableHead>
                  <TableHead className="min-w-[140px]">Created</TableHead>
                  <TableHead className="min-w-[140px]">Expires</TableHead>
                  <TableHead className="min-w-[140px]">Last sent</TableHead>
                  <TableHead className="min-w-[260px]">Payment URL</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell>
                      <div className="flex flex-col gap-0.5">
                        <span className="font-medium">
                          {session.providerSessionId}
                        </span>
                        {session.providerPaymentLinkId && (
                          <span className="text-muted-foreground text-xs">
                            link {session.providerPaymentLinkId}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono tabular-nums">
                      {formatMoney(session.amountCents, session.currency)}
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        meta={SESSION_STATUS_META[session.status]}
                      />
                    </TableCell>
                    <TableCell>
                      <StatusBadge
                        meta={PAYMENT_STATUS_META[session.paymentStatus]}
                      />
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {formatTimestamp(session.createdAt)}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {session.expiresAt ? (
                        formatTimestamp(session.expiresAt)
                      ) : (
                        <span className="italic">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {session.lastSentAt ? (
                        formatTimestamp(session.lastSentAt)
                      ) : (
                        <span className="italic">Not sent</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span
                          className="bg-muted/40 rounded px-1.5 py-0.5 font-mono text-xs"
                          title={session.paymentUrl}
                        >
                          {truncateUrl(session.paymentUrl)}
                        </span>
                        <CopyButton
                          value={session.paymentUrl}
                          ariaLabel={`Copy payment URL for ${session.providerSessionId}`}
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

function EmptySessions() {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-sm">
      <CreditCard className="size-6" aria-hidden />
      <span>No payment sessions yet</span>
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
