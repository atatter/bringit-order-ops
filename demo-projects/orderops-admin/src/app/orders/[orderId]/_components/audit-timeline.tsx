import { History } from "lucide-react";

import { StatusBadge } from "@/components/admin/status-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AuditEvent } from "@/db/schema";
import { AUDIT_EVENT_META } from "@/features/audit/event-meta";

export interface AuditTimelineProps {
  events: AuditEvent[];
}

export function AuditTimeline({ events }: AuditTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base">Activity</CardTitle>
        <p className="text-muted-foreground text-sm">
          Chronological audit trail for this order.
        </p>
      </CardHeader>
      <CardContent>
        {events.length === 0 ? (
          <Empty />
        ) : (
          <ol className="relative space-y-4">
            <span
              className="bg-border absolute left-[7px] top-1 bottom-1 w-px"
              aria-hidden
            />
            {events.map((event) => {
              const meta = AUDIT_EVENT_META[event.eventType];
              return (
                <li key={event.id} className="relative pl-6">
                  <span
                    aria-hidden
                    className="bg-card border-border absolute left-0 top-1.5 size-4 rounded-full border-2"
                  />
                  <div className="grid gap-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <StatusBadge meta={meta} />
                      <time
                        dateTime={event.createdAt}
                        className="text-muted-foreground text-xs"
                      >
                        {formatTimestamp(event.createdAt)}
                      </time>
                    </div>
                    <p className="text-sm">{event.summary}</p>
                    <p className="text-muted-foreground text-xs">
                      by {event.actor}
                    </p>
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function Empty() {
  return (
    <div className="text-muted-foreground flex flex-col items-center gap-2 py-8 text-sm">
      <History className="size-6" aria-hidden />
      <span>No audit events yet</span>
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
