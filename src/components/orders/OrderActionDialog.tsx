
"use client";

import { useState, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface OrderActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  fieldLabel: string;
  placeholder: string;
  isLoading: boolean;
  errorMessage: string | null;
  onConfirm: (value: string) => void;
  required?: boolean;
}

/**
 * Dialog used for order transitions and cancellation.
 *
 * @param props - Component props.
 * @returns The action dialog.
 */
export function OrderActionDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  fieldLabel,
  placeholder,
  isLoading,
  errorMessage,
  onConfirm,
  required = false,
}: OrderActionDialogProps): ReactElement {
  const [value, setValue] = useState("");

  /**
   * Clears the input and closes the dialog.
   *
   * @param nextOpen - Whether the dialog should remain open.
   */
  function handleOpenChange(nextOpen: boolean): void {
    if (!nextOpen && !isLoading) {
      setValue("");
    }

    onOpenChange(nextOpen);
  }

  /**
   * Submits the entered value to the parent component.
   */
  function handleConfirm(): void {
    onConfirm(value.trim());
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-lg rounded-2xl border border-[#E8D8C3] bg-[#FFFEFC]">
        <DialogHeader>
          <DialogTitle className="text-[#4B3621]">
            {title}
          </DialogTitle>

          <DialogDescription className="text-[#806B56]">
            {description}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          <Label htmlFor="order-action-note" className="text-[#4B3621]">
            {fieldLabel}
          </Label>

          <Textarea
            id="order-action-note"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder={placeholder}
            maxLength={300}
            rows={4}
            className="resize-none border-[#E8D8C3] focus-visible:ring-[#A87945]"
          />

          <p className="text-end text-xs text-[#806B56]">
            {value.length}/300
          </p>
        </div>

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
            onClick={() => handleOpenChange(false)}
          >
            Cancel
          </Button>

          <Button
            type="button"
            disabled={isLoading || (required && !value.trim())}
            onClick={handleConfirm}
            className="bg-[#4B3621] text-white hover:bg-[#382817]"
          >
            {isLoading ? "Working..." : confirmLabel}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
