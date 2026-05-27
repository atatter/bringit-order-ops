import { ORDER_STATUSES, type OrderStatus } from "@/db/schema";

export const ORDER_LIST_QUERY_PARAM = "query";
export const ORDER_LIST_STATUS_PARAM = "status";

export interface OrderListParams {
  query: string;
  status: OrderStatus | undefined;
}

export function parseOrderListSearchParams(
  raw: Record<string, string | string[] | undefined> | undefined,
): OrderListParams {
  const rawQuery = raw?.[ORDER_LIST_QUERY_PARAM];
  const rawStatus = raw?.[ORDER_LIST_STATUS_PARAM];
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery) ?? "";
  const status = Array.isArray(rawStatus) ? rawStatus[0] : rawStatus;
  return {
    query: query.toString().trim(),
    status:
      status && (ORDER_STATUSES as readonly string[]).includes(status)
        ? (status as OrderStatus)
        : undefined,
  };
}
