"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { deleteOrderAction } from "../actions";

export interface DeleteOrderDialogProps {
  orderId: string;
  orderReference: string;
  /** When true, the action is blocked locally and the dialog explains why. */
  isPaid: boolean;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** If set, the user is navigated here after a successful delete. */
  redirectAfterDelete?: string;
}

export function DeleteOrderDialog({
  orderId,
  orderReference,
  isPaid,
  open,
  onOpenChange,
  redirectAfterDelete,
}: DeleteOrderDialogProps) {
  const [pending, startTransition] = React.useTransition();
  const [formError, setFormError] = React.useState<string | undefined>();
  const router = useRouter();

  function handleConfirm() {
    setFormError(undefined);
    startTransition(async () => {
      const result = await deleteOrderAction(orderId);
      if (result.ok) {
        toast.success(`Order ${orderReference} deleted`);
        onOpenChange(false);
        if (redirectAfterDelete) router.push(redirectAfterDelete);
      } else {
        setFormError(result.formError);
      }
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(next) => {
        if (!pending) onOpenChange(next);
        if (!next) setFormError(undefined);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {orderReference}?</AlertDialogTitle>
          <AlertDialogDescription>
            {isPaid
              ? "This order is marked paid and cannot be deleted from the baseline. Paid orders require a different workflow."
              : "This will permanently remove the order, its payment sessions, and audit events. This action cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>
        {formError && (
          <p className="text-destructive text-sm" role="alert">
            {formError}
          </p>
        )}
        <AlertDialogFooter>
          <AlertDialogCancel render={<Button variant="ghost" />}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            render={
              <Button
                variant="destructive"
                onClick={handleConfirm}
                disabled={pending || isPaid}
              />
            }
          >
            {pending && (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            )}
            Delete order
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
