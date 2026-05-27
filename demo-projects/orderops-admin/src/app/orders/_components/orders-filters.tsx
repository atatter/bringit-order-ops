"use client";

import * as React from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ORDER_STATUSES } from "@/db/schema";
import {
  ORDER_LIST_QUERY_PARAM,
  ORDER_LIST_STATUS_PARAM,
} from "@/features/orders/search-params";
import { ORDER_STATUS_META } from "@/features/orders/status-meta";

const STATUS_OPTIONS = ["all", ...ORDER_STATUSES] as const;

export interface OrdersFiltersProps {
  query: string;
  status?: (typeof ORDER_STATUSES)[number];
}

export function OrdersFilters({ query, status }: OrdersFiltersProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  // The URL is the source of truth for the active filter. The input is
  // uncontrolled (defaultValue + key) so external updates remount it
  // without triggering React 19's setState-in-effect lint rule.
  const inputRef = React.useRef<HTMLInputElement>(null);

  const navigate = React.useCallback(
    (next: { query?: string; status?: string | undefined }) => {
      const params = new URLSearchParams(searchParams.toString());
      if ("query" in next) {
        if (next.query) params.set(ORDER_LIST_QUERY_PARAM, next.query);
        else params.delete(ORDER_LIST_QUERY_PARAM);
      }
      if ("status" in next) {
        if (next.status && next.status !== "all")
          params.set(ORDER_LIST_STATUS_PARAM, next.status);
        else params.delete(ORDER_LIST_STATUS_PARAM);
      }
      const qs = params.toString();
      router.push(`/orders${qs ? `?${qs}` : ""}`);
    },
    [router, searchParams],
  );

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = inputRef.current?.value.trim() ?? "";
    navigate({ query: value });
  }

  const hasFilters = Boolean(query) || Boolean(status);

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-2 sm:flex-row sm:items-center"
      role="search"
      aria-label="Filter orders"
    >
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2"
        />
        <Input
          key={query}
          ref={inputRef}
          name={ORDER_LIST_QUERY_PARAM}
          defaultValue={query}
          placeholder="Search by reference, title, customer, or email"
          aria-label="Search orders"
          className="pl-8"
        />
      </div>
      <Select
        value={status ?? "all"}
        onValueChange={(value) => {
          const next = typeof value === "string" ? value : "all";
          navigate({ status: next === "all" ? undefined : next });
        }}
      >
        <SelectTrigger className="sm:w-44" aria-label="Filter by status">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUS_OPTIONS.map((value) => (
            <SelectItem key={value} value={value}>
              {value === "all" ? "All statuses" : ORDER_STATUS_META[value].label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button type="submit" variant="secondary">
        Search
      </Button>
      {hasFilters && (
        <Button
          type="button"
          variant="ghost"
          onClick={() => {
            if (inputRef.current) inputRef.current.value = "";
            router.push("/orders");
          }}
        >
          <X className="size-4" aria-hidden /> Reset
        </Button>
      )}
    </form>
  );
}
