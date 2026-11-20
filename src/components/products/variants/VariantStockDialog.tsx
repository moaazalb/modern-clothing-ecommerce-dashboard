"use client";

import { useState } from "react";
import type { FormEvent, ReactElement } from "react";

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

import type { AdminProductVariant } from "@/features/products/types/adminProductVariants.types";

const CONTROL_CLASS =
  "w-full rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] shadow-sm outline-none hover:border-[#D6B58A] focus-visible:border-[#A87945] focus-visible:ring-2 focus-visible:ring-[#D6B58A]/40 disabled:cursor-not-allowed disabled:bg-[#F8F4ED] disabled:opacity-70";

type StockUpdate =
  | { mode: "set"; stockQuantity: number }
  | { mode: "adjust"; delta: number };

interface VariantStockDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: AdminProductVariant | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (update: StockUpdate) => void;
}

/**
 * Provides direct stock setting and relative stock adjustment.
 *
 * @param props - Component props.
 * @returns The stock management dialog.
 */
export function VariantStockDialog({
  open,
  onOpenChange,
  variant,
  isSubmitting,
  errorMessage,
  onSubmit,
}: VariantStockDialogProps): ReactElement {
  const [mode, setMode] = useState<"set" | "adjust">("set");

  /**
   * Reads the selected stock operation and submits its value.
   *
   * @param event - Form submit event.
   * @returns Nothing.
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const value = Number(data.get("stockValue"));

    if (mode === "set") {
      onSubmit({ mode: "set", stockQuantity: value });
      return;
    }

    onSubmit({ mode: "adjust", delta: value });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[calc(100%-1.5rem)] max-w-md rounded-2xl border border-[#E8D8C3] bg-[#FFFEFC]">
        <DialogHeader>
          <DialogTitle className="text-[#4B3621]">
            Manage Stock
          </DialogTitle>

          <DialogDescription className="text-[#806B56]">
            {variant
              ? `Current stock: ${variant.stockQuantity}`
              : "Update variant stock."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="stock-mode" className="text-[#4B3621]">
              Operation
            </Label>

            <select
              id="stock-mode"
              value={mode}
              onChange={(event) =>
                setMode(event.target.value as "set" | "adjust")
              }
              disabled={isSubmitting}
              className={`${CONTROL_CLASS} h-11`}
            >
              <option value="set">Set exact quantity</option>
              <option value="adjust">Adjust quantity (+ / -)</option>
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="stock-value" className="text-[#4B3621]">
              {mode === "set" ? "New Stock Quantity" : "Stock Change"}
            </Label>

            <input
              key={mode}
              id="stock-value"
              name="stockValue"
              type="number"
              required
              min={mode === "set" ? 0 : -1000000}
              max={1000000}
              step="1"
              defaultValue={mode === "set" ? variant?.stockQuantity ?? 0 : 0}
              disabled={isSubmitting}
              className={`${CONTROL_CLASS} h-11`}
            />

            <p className="text-xs text-[#806B56]">
              {mode === "set"
                ? "Enter a quantity between 0 and 1,000,000."
                : "Enter a non-zero integer. Use a negative number to reduce stock."}
            </p>
          </div>

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {errorMessage}
            </p>
          )}

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={isSubmitting}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-[#A87945] text-white hover:bg-[#4B3621]"
            >
              {isSubmitting ? "Updating..." : "Update Stock"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}