import * as React from "react";
import { cn } from "@/lib/utils";
import type { StatusBadgeMeta } from "@/features/orders/status-meta";

/**
 * Status pill used across the orders list, detail, and payment-session
 * surfaces. Carries both a color tint *and* a glyph so the meaning does
 * not rely on color alone.
 */
export function StatusBadge({
  meta,
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & { meta: StatusBadgeMeta }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium leading-none whitespace-nowrap",
        meta.className,
        className,
      )}
      {...props}
    >
      {meta.glyph && (
        <span aria-hidden className="text-[0.65rem] leading-none">
          {meta.glyph}
        </span>
      )}
      {meta.label}
    </span>
  );
}
