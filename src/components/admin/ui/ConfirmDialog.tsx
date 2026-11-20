"use client";

import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  isLoading: boolean;
  errorMessage: string | null;
  onConfirm: () => void;
}

/**
 * Confirmation dialog for destructive actions. The server error (for
 * example "this brand is used by products") is shown inside it.
 *
 * @param props - Component props.
 * @returns The dialog.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  isLoading,
  errorMessage,
  onConfirm,
}: ConfirmDialogProps): ReactElement {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[#E8D8C3] bg-[#FFFEFC]">
        <DialogHeader>
          <DialogTitle className="text-[#4B3621]">{title}</DialogTitle>
          <DialogDescription className="text-[#806B56]">{description}</DialogDescription>
        </DialogHeader>

        {errorMessage && (
          <p role="alert" className="text-sm text-red-700">
            {errorMessage}
          </p>
        )}

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLoading}
            onClick={() => onOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            type="button"
            disabled={isLoading}
            onClick={onConfirm}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {isLoading ? "Working..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}