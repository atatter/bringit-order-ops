"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import {
  OrderFormFields,
  type OrderFormFieldErrors,
  type OrderFormFieldsDefaults,
} from "./order-form-fields";
import { updateOrderAction } from "../actions";

export interface EditOrderDialogProps {
  orderId: string;
  defaults: OrderFormFieldsDefaults;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditOrderDialog({
  orderId,
  defaults,
  open,
  onOpenChange,
}: EditOrderDialogProps) {
  const [pending, startTransition] = React.useTransition();
  const [errors, setErrors] = React.useState<OrderFormFieldErrors>({});
  const [formError, setFormError] = React.useState<string | undefined>();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrors({});
    setFormError(undefined);
    startTransition(async () => {
      const result = await updateOrderAction(orderId, formData);
      if (result.ok) {
        toast.success("Order updated");
        onOpenChange(false);
      } else {
        if (result.fieldErrors) setErrors(result.fieldErrors);
        if (result.formError) setFormError(result.formError);
      }
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
        if (!next) {
          setErrors({});
          setFormError(undefined);
        }
      }}
    >
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Edit order</DialogTitle>
            <DialogDescription>
              Update the order. Status moves between open, on hold,
              cancelled, and disputed.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <OrderFormFields
              defaults={defaults}
              disabled={pending}
              fieldErrors={errors}
            />
          </div>
          {formError && (
            <p className="text-destructive mb-3 text-sm" role="alert">
              {formError}
            </p>
          )}
          <DialogFooter>
            <DialogClose render={<Button variant="ghost" type="button" />}>
              Cancel
            </DialogClose>
            <Button type="submit" disabled={pending}>
              {pending && (
                <Loader2 className="size-4 animate-spin" aria-hidden />
              )}
              Save changes
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
