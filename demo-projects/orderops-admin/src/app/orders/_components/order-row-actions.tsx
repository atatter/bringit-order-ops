"use client";

import * as React from "react";
import Link from "next/link";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { EditOrderDialog } from "./edit-order-dialog";
import { DeleteOrderDialog } from "./delete-order-dialog";
import type { OrderFormFieldsDefaults } from "./order-form-fields";

export interface OrderRowActionsProps {
  orderId: string;
  orderReference: string;
  detailHref: string;
  isPaid: boolean;
  defaults: OrderFormFieldsDefaults;
}

export function OrderRowActions({
  orderId,
  orderReference,
  detailHref,
  isPaid,
  defaults,
}: OrderRowActionsProps) {
  const [editOpen, setEditOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Actions for ${orderReference}`}
            />
          }
        >
          <MoreHorizontal className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem render={<Link href={detailHref} />}>
            <Eye className="size-4" aria-hidden /> View
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setEditOpen(true)}>
            <Pencil className="size-4" aria-hidden /> Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            onSelect={() => setDeleteOpen(true)}
            disabled={isPaid}
            className="text-destructive focus:text-destructive"
          >
            <Trash2 className="size-4" aria-hidden /> Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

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
      />
    </>
  );
}
