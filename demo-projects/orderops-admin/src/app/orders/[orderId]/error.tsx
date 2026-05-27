"use client";

import * as React from "react";
import Link from "next/link";
import { AlertTriangle, ChevronLeft } from "lucide-react";

import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";

export default function OrderDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error("Order detail error:", error);
  }, [error]);

  return (
    <AdminShell
      breadcrumbs={[
        { label: "Orders", href: "/orders" },
        { label: "Error" },
      ]}
    >
      <div className="bg-card mx-auto mt-12 flex max-w-md flex-col items-center gap-4 rounded-md border px-6 py-12 text-center">
        <AlertTriangle className="text-destructive size-8" aria-hidden />
        <div className="grid gap-1">
          <h1 className="text-lg font-semibold">Something went wrong</h1>
          <p className="text-muted-foreground text-sm">
            We couldn&apos;t load that order. Try again or head back to the
            list.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={reset}>
            Try again
          </Button>
          <Button variant="ghost" render={<Link href="/orders" />}>
            <ChevronLeft className="size-4" aria-hidden /> Back to orders
          </Button>
        </div>
      </div>
    </AdminShell>
  );
}
