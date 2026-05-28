import type { OrderStatus, PaymentStatus, PaymentLifecycleStatus } from "@/db/schema";

export interface StatusBadgeMeta {
  label: string;
  /** Tailwind classes (light + dark) for foreground + background. */
  className: string;
  /** Optional helper icon glyph used as a non-color cue. */
  glyph?: string;
}

export const ORDER_STATUS_META: Record<OrderStatus, StatusBadgeMeta> = {
  open: {
    label: "Open",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-200",
    glyph: "●",
  },
  on_hold: {
    label: "On hold",
    className:
      "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200",
    glyph: "❚❚",
  },
  paid: {
    label: "Paid",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200",
    glyph: "✓",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
    glyph: "—",
  },
  disputed: {
    label: "Disputed",
    className:
      "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-200",
    glyph: "!",
  },
};

export const PAYMENT_LIFECYCLE_STATUS_META: Record<PaymentLifecycleStatus, StatusBadgeMeta> = {
  open: {
    label: "Open",
    className:
      "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-500/40 dark:bg-blue-500/15 dark:text-blue-200",
    glyph: "●",
  },
  complete: {
    label: "Complete",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-200",
    glyph: "✓",
  },
  expired: {
    label: "Expired",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
    glyph: "⌛",
  },
  cancelled: {
    label: "Cancelled",
    className:
      "border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-500/40 dark:bg-zinc-500/15 dark:text-zinc-200",
    glyph: "—",
  },
};

export const PAYMENT_STATUS_META: Record<PaymentStatus, StatusBadgeMeta> = {
  unpaid: {
    label: "Unpaid",
    className:
      "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-200",
    glyph: "○",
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
    glyph: "✕",
  },
};
