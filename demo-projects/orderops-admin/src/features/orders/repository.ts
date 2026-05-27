import { and, desc, eq, like, or, sql } from "drizzle-orm";
import type { AppDatabase } from "@/db/client";
import { orders, type Order, type OrderStatus } from "@/db/schema";

export function findOrderById(
  db: AppDatabase,
  id: string,
): Order | undefined {
  return db
    .select()
    .from(orders)
    .where(eq(orders.id, id))
    .get();
}

export function findOrderByReference(
  db: AppDatabase,
  reference: string,
): Order | undefined {
  return db
    .select()
    .from(orders)
    .where(eq(orders.reference, reference))
    .get();
}

export interface OrderListFilters {
  query?: string;
  status?: OrderStatus;
}

export function listOrders(
  db: AppDatabase,
  filters: OrderListFilters = {},
): Order[] {
  const conditions = [] as ReturnType<typeof eq>[];
  if (filters.status) {
    conditions.push(eq(orders.status, filters.status));
  }
  if (filters.query) {
    const pattern = `%${filters.query.trim().toLowerCase()}%`;
    const queryCond = or(
      like(sql`lower(${orders.reference})`, pattern),
      like(sql`lower(${orders.title})`, pattern),
      like(sql`lower(${orders.customerName})`, pattern),
      like(sql`lower(${orders.customerEmail})`, pattern),
    );
    if (queryCond) conditions.push(queryCond as never);
  }
  const where =
    conditions.length === 0
      ? undefined
      : conditions.length === 1
        ? conditions[0]
        : and(...conditions);

  let q = db.select().from(orders).$dynamic();
  if (where) q = q.where(where);
  return q.orderBy(desc(orders.updatedAt)).all();
}
