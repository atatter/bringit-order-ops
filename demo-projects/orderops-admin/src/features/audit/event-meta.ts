import type { AuditEventType } from "@/db/schema";
import type { StatusBadgeMeta } from "@/features/orders/status-meta";

export const AUDIT_EVENT_META: Record<AuditEventType, StatusBadgeMeta> = {
  order_created: {
    label: "Created",
    glyph: "+",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200",
  },
  order_updated: {
    label: "Updated",
    glyph: "✎",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-200",
  },
  order_deleted: {
    label: "Deleted",
    glyph: "−",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
  },
  payment_link_created: {
    label: "Link created",
    glyph: "🔗",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-200",
  },
  payment_link_sent: {
    label: "Link sent",
    glyph: "➤",
    className:
      "border-indigo-200 bg-indigo-50 text-indigo-800 dark:border-indigo-500/40 dark:bg-indigo-500/15 dark:text-indigo-200",
  },
  payment_session_expired: {
    label: "Session expired",
    glyph: "⌛",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
  },
  payment_received: {
    label: "Payment received",
    glyph: "✓",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200",
  },
};
