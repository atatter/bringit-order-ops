"use client";

import * as React from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CURRENCIES } from "@/db/schema";
import { EDITABLE_ORDER_STATUSES } from "@/features/orders/schemas";
import { ORDER_STATUS_META } from "@/features/orders/status-meta";

export type OrderFormFieldErrors = Partial<
  Record<
    | "reference"
    | "title"
    | "customerName"
    | "customerEmail"
    | "totalAmount"
    | "currency"
    | "status"
    | "internalNote",
    string
  >
>;

export interface OrderFormFieldsDefaults {
  reference?: string;
  title?: string;
  customerName?: string;
  customerEmail?: string;
  totalAmount?: string;
  currency?: (typeof CURRENCIES)[number];
  status?: (typeof EDITABLE_ORDER_STATUSES)[number];
  internalNote?: string;
}

export interface OrderFormFieldsProps {
  defaults?: OrderFormFieldsDefaults;
  fieldErrors?: OrderFormFieldErrors;
  /** Disable the form while a Server Action is pending. */
  disabled?: boolean;
}

export function OrderFormFields({
  defaults,
  fieldErrors,
  disabled,
}: OrderFormFieldsProps) {
  return (
    <div className="grid gap-4">
      <div className="grid gap-2 sm:grid-cols-2">
        <FieldShell
          id="reference"
          label="Order reference"
          error={fieldErrors?.reference}
        >
          <Input
            id="reference"
            name="reference"
            defaultValue={defaults?.reference}
            disabled={disabled}
            placeholder="ORD-1042"
            autoComplete="off"
            required
            aria-invalid={Boolean(fieldErrors?.reference) || undefined}
          />
        </FieldShell>
        <FieldShell id="title" label="Title" error={fieldErrors?.title}>
          <Input
            id="title"
            name="title"
            defaultValue={defaults?.title}
            disabled={disabled}
            placeholder="Quarterly support retainer"
            required
            aria-invalid={Boolean(fieldErrors?.title) || undefined}
          />
        </FieldShell>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        <FieldShell
          id="customerName"
          label="Customer name"
          error={fieldErrors?.customerName}
        >
          <Input
            id="customerName"
            name="customerName"
            defaultValue={defaults?.customerName}
            disabled={disabled}
            required
            aria-invalid={Boolean(fieldErrors?.customerName) || undefined}
          />
        </FieldShell>
        <FieldShell
          id="customerEmail"
          label="Customer email"
          error={fieldErrors?.customerEmail}
        >
          <Input
            id="customerEmail"
            name="customerEmail"
            type="email"
            inputMode="email"
            autoComplete="off"
            defaultValue={defaults?.customerEmail}
            disabled={disabled}
            required
            aria-invalid={Boolean(fieldErrors?.customerEmail) || undefined}
          />
        </FieldShell>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <FieldShell
            id="totalAmount"
            label="Total amount"
            error={fieldErrors?.totalAmount}
          >
            <Input
              id="totalAmount"
              name="totalAmount"
              inputMode="decimal"
              defaultValue={defaults?.totalAmount}
              placeholder="0.00"
              disabled={disabled}
              required
              aria-invalid={Boolean(fieldErrors?.totalAmount) || undefined}
            />
          </FieldShell>
        </div>
        <FieldShell
          id="currency"
          label="Currency"
          error={fieldErrors?.currency}
        >
          <Select
            name="currency"
            defaultValue={defaults?.currency ?? "EUR"}
            disabled={disabled}
          >
            <SelectTrigger
              id="currency"
              aria-invalid={Boolean(fieldErrors?.currency) || undefined}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </FieldShell>
      </div>

      <FieldShell
        id="status"
        label="Status"
        error={fieldErrors?.status}
        hint="Paid status is set automatically by payment flows, not here."
      >
        <Select
          name="status"
          defaultValue={defaults?.status ?? "open"}
          disabled={disabled}
        >
          <SelectTrigger
            id="status"
            aria-invalid={Boolean(fieldErrors?.status) || undefined}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {EDITABLE_ORDER_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {ORDER_STATUS_META[s].label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldShell>

      <FieldShell
        id="internalNote"
        label="Internal note"
        error={fieldErrors?.internalNote}
        hint="Visible to support staff only."
        optional
      >
        <Textarea
          id="internalNote"
          name="internalNote"
          rows={3}
          defaultValue={defaults?.internalNote}
          disabled={disabled}
          aria-invalid={Boolean(fieldErrors?.internalNote) || undefined}
        />
      </FieldShell>
    </div>
  );
}

interface FieldShellProps {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  optional?: boolean;
  children: React.ReactNode;
}

function FieldShell({
  id,
  label,
  error,
  hint,
  optional,
  children,
}: FieldShellProps) {
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id} className="flex items-center gap-1.5">
        <span>{label}</span>
        {optional && (
          <span className="text-muted-foreground text-xs font-normal">
            (optional)
          </span>
        )}
      </Label>
      {children}
      {error ? (
        <p className="text-destructive text-xs" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-muted-foreground text-xs">{hint}</p>
      ) : null}
    </div>
  );
}
