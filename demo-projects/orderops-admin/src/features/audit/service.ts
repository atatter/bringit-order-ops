import type { AppDatabase } from "@/db/client";
import { auditEvents, type AuditEventType } from "@/db/schema";
import { newAuditEventId } from "@/features/orders/ids";

export interface AuditWriter {
  record(input: {
    orderId: string;
    actor: string;
    eventType: AuditEventType;
    summary: string;
    metadata?: Record<string, unknown> | null;
    at?: string;
  }): void;
}

export function createAuditWriter(db: AppDatabase): AuditWriter {
  return {
    record({ orderId, actor, eventType, summary, metadata, at }) {
      db.insert(auditEvents)
        .values({
          id: newAuditEventId(),
          orderId,
          actor,
          eventType,
          summary,
          metadataJson: metadata ? JSON.stringify(metadata) : null,
          createdAt: at ?? new Date().toISOString(),
        })
        .run();
    },
  };
}
