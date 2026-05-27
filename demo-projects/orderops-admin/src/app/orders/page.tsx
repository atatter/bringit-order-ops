import Link from "next/link";
import { ListOrdered } from "lucide-react";

import { AdminShell } from "@/components/admin/shell";
import { Button } from "@/components/ui/button";
import { getDatabase } from "@/db/client";
import { listOrders } from "@/features/orders/repository";
import { parseOrderListSearchParams } from "@/features/orders/search-params";

import { CreateOrderButton } from "./_components/create-order-dialog";
import { OrdersFilters } from "./_components/orders-filters";
import { OrdersTable } from "./_components/orders-table";

export const dynamic = "force-dynamic";

interface OrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function OrdersPage({ searchParams }: OrdersPageProps) {
  const params = parseOrderListSearchParams(await searchParams);
  const orders = listOrders(getDatabase(), {
    query: params.query || undefined,
    status: params.status,
  });
  const filtersActive = Boolean(params.query) || Boolean(params.status);

  return (
    <AdminShell
      breadcrumbs={[{ label: "Orders" }]}
      headerActions={<CreateOrderButton />}
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-xl font-semibold tracking-tight">Orders</h1>
          <p className="text-muted-foreground text-sm">
            Internal order operations workspace. Payment sessions are
            read-only and live on the order detail page.
          </p>
        </div>
        <OrdersFilters query={params.query} status={params.status} />
        {orders.length > 0 ? (
          <OrdersTable orders={orders} />
        ) : filtersActive ? (
          <EmptyMatchingOrders />
        ) : (
          <EmptyOrders />
        )}
      </div>
    </AdminShell>
  );
}

function EmptyOrders() {
  return (
    <div className="bg-card flex flex-col items-center gap-3 rounded-md border px-6 py-12 text-center">
      <ListOrdered
        className="text-muted-foreground size-8"
        aria-hidden
      />
      <div className="grid gap-1">
        <p className="font-medium">No orders found</p>
        <p className="text-muted-foreground text-sm">
          The database is empty. Create the first order to get started.
        </p>
      </div>
      <CreateOrderButton />
    </div>
  );
}

function EmptyMatchingOrders() {
  return (
    <div className="bg-card flex flex-col items-center gap-3 rounded-md border px-6 py-12 text-center">
      <ListOrdered
        className="text-muted-foreground size-8"
        aria-hidden
      />
      <div className="grid gap-1">
        <p className="font-medium">No matching orders</p>
        <p className="text-muted-foreground text-sm">
          Try widening the search or clearing the status filter.
        </p>
      </div>
      <Button variant="ghost" render={<Link href="/orders" />}>
        Clear filters
      </Button>
    </div>
  );
}
