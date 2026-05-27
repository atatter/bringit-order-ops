"use client";

import * as React from "react";
import { Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  EditOrderDialog,
} from "@/app/orders/_components/edit-order-dialog";
import { DeleteOrderDialog } from "@/app/orders/_components/delete-order-dialog";
import type { OrderFormFieldsDefaults } from "@/app/orders/_components/order-form-fields";

export interface OrderDetailActionsProps {
  orderId: string;
  orderReference: string;
  isPaid: boolean;
  defaults: OrderFormFieldsDefaults;
}

export function OrderDetailActions({
  orderId,
  orderReference,
  isPaid,
  defaults,
}: OrderDetailActionsProps) {
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  return (
    <>
      <div className="flex items-center gap-1">
        <Button variant="ghost" size="sm" onClick={() => setEditOpen(true)}>
          <Pencil className="size-4" aria-hidden /> Edit
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDeleteOpen(true)}
          disabled={isPaid}
          className="text-destructive hover:text-destructive disabled:text-muted-foreground"
        >
          <Trash2 className="size-4" aria-hidden /> Delete
        </Button>
      </div>

      <EditOrderDialog
        orderId={orderId}
        defaults={defaults}
        open={editOpen}
        onOpenChange={setEditOpen}
      />
      <DeleteOrderDialog
        orderId={orderId}
        orderReference={orderReference}
        isPaid={isPaid}
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        redirectAfterDelete="/orders"
      />
    </>
  );
}
