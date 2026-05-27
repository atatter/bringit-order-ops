import Link from "next/link";
import { ChevronLeft, FileQuestion } from "lucide-react";

import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";

export default function OrderNotFound() {
  return (
    <AdminShell
      breadcrumbs={[{ label: "Orders", href: "/orders" }, { label: "Not found" }]}
    >
      <div className="bg-card mx-auto mt-12 flex max-w-md flex-col items-center gap-4 rounded-md border px-6 py-12 text-center">
        <FileQuestion
          className="text-muted-foreground size-8"
          aria-hidden
        />
        <div className="grid gap-1">
          <h1 className="text-lg font-semibold">Order not found</h1>
          <p className="text-muted-foreground text-sm">
            We couldn&apos;t find that order. It may have been deleted or the
            link is incorrect.
          </p>
        </div>
        <Button render={<Link href="/orders" />}>
          <ChevronLeft className="size-4" aria-hidden /> Back to orders
        </Button>
      </div>
    </AdminShell>
  );
}
