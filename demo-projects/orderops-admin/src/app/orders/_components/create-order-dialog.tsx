"use client";

import * as React from "react";
import { Loader2, Plus } from "lucide-react";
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
  DialogTrigger,
} from "@/components/ui/dialog";

import {
  OrderFormFields,
  type OrderFormFieldErrors,
} from "./order-form-fields";
import { createOrderAction } from "../actions";

export function CreateOrderButton() {
  const [open, setOpen] = React.useState(false);
  const [pending, startTransition] = React.useTransition();
  const [errors, setErrors] = React.useState<OrderFormFieldErrors>({});
  const [formError, setFormError] = React.useState<string | undefined>();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrors({});
    setFormError(undefined);
    startTransition(async () => {
      const result = await createOrderAction(formData);
      if (result.ok) {
        toast.success("Order created");
        setOpen(false);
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
        if (!pending) setOpen(next);
        if (!next) {
          setErrors({});
          setFormError(undefined);
        }
      }}
    >
      <DialogTrigger render={<Button size="sm" />}>
        <Plus className="size-4" aria-hidden /> New order
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <form onSubmit={handleSubmit} noValidate>
          <DialogHeader>
            <DialogTitle>Create order</DialogTitle>
            <DialogDescription>
              Add a new order to OrderOps. Payment sessions are created
              separately by payment workflows.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <OrderFormFields disabled={pending} fieldErrors={errors} />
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
              Create order
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
