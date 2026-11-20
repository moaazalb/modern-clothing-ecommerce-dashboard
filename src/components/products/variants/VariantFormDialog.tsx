"use client";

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

import type {
  AdminProductVariant,
  CreateAdminProductVariantPayload,
  UpdateAdminProductVariantPayload,
} from "@/features/products/types/adminProductVariants.types";
import type {
  AdminColor,
  AdminSize,
} from "@/features/catalog/types/adminCatalog.types";
import { ProductSizeType } from "@/features/products/types/adminProductDetail.types";

const CONTROL_CLASS =
  "w-full rounded-lg border border-[#E8D8C3] bg-white px-3 text-sm text-[#4B3621] shadow-sm outline-none hover:border-[#D6B58A] focus-visible:border-[#A87945] focus-visible:ring-2 focus-visible:ring-[#D6B58A]/40 disabled:cursor-not-allowed disabled:bg-[#F8F4ED] disabled:opacity-70";

type VariantFormValues =
  | CreateAdminProductVariantPayload
  | UpdateAdminProductVariantPayload;

interface VariantFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  variant: AdminProductVariant | null;
  colors: readonly AdminColor[];
  sizes: readonly AdminSize[];
  sizeType: ProductSizeType | null;
  isSubmitting: boolean;
  errorMessage: string | null;
  onSubmit: (values: VariantFormValues) => void;
}

/**
 * Renders the create and edit form for a product variant.
 *
 * Color and size are selected only when creating a variant because the
 * backend does not allow changing these values after creation.
 *
 * @param props - Component props.
 * @returns The variant form dialog.
 */
export function VariantFormDialog({
  open,
  onOpenChange,
  variant,
  colors,
  sizes,
  sizeType,
  isSubmitting,
  errorMessage,
  onSubmit,
}: VariantFormDialogProps): ReactElement {
  const isEditing = variant !== null;

  /**
   * Reads the form and creates the request expected by the backend.
   *
   * @param event - Form submit event.
   * @returns Nothing.
   */
  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();

    const data = new FormData(event.currentTarget);
    const sku = String(data.get("sku") ?? "").trim().toUpperCase();
    const rawPrice = String(data.get("price") ?? "").trim();
    const price = rawPrice === "" ? null : rawPrice;
    const isActive = data.has("isActive");

    if (isEditing) {
      const values: UpdateAdminProductVariantPayload = {
        sku,
        price,
        isActive,
      };

      onSubmit(values);
      return;
    }

    const rawSizeId = String(data.get("sizeId") ?? "").trim();
    const rawStock = String(data.get("stockQuantity") ?? "0").trim();

    const values: CreateAdminProductVariantPayload = {
      colorId: String(data.get("colorId") ?? ""),
      ...(sizeType ? { sizeId: rawSizeId } : {}),
      sku,
      price,
      stockQuantity: Number(rawStock),
      isActive,
    };

    onSubmit(values);
  };

  const activeColors = colors.filter((color) => color.isActive);
  const activeSizes = sizes.filter(
    (size) => size.isActive && size.sizeType === sizeType,
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-2xl border border-[#E8D8C3] bg-[#FFFEFC]">
        <DialogHeader>
          <DialogTitle className="text-[#4B3621]">
            {isEditing ? "Edit Variant" : "Add Variant"}
          </DialogTitle>

          <DialogDescription className="text-[#806B56]">
            {isEditing
              ? "Update the SKU, price, or active status."
              : "Create a variant by selecting its color, size, and SKU."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {!isEditing && (
            <>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="variant-color" className="text-[#4B3621]">
                  Color *
                </Label>

                <select
                  id="variant-color"
                  name="colorId"
                  required
                  defaultValue=""
                  disabled={isSubmitting}
                  className={`${CONTROL_CLASS} h-11`}
                >
                  <option value="" disabled>
                    Select a color
                  </option>

                  {activeColors.map((color) => (
                    <option key={color.id} value={color.id}>
                      {color.name}
                    </option>
                  ))}
                </select>

                {activeColors.length === 0 && (
                  <p className="text-xs text-red-600">
                    No active linked colors are available for this product.
                  </p>
                )}
              </div>

              {sizeType && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="variant-size" className="text-[#4B3621]">
                    Size *
                  </Label>

                  <select
                    id="variant-size"
                    name="sizeId"
                    required
                    defaultValue=""
                    disabled={isSubmitting}
                    className={`${CONTROL_CLASS} h-11`}
                  >
                    <option value="" disabled>
                      Select a size
                    </option>

                    {activeSizes.map((size) => (
                      <option key={size.id} value={size.id}>
                        {size.name}
                      </option>
                    ))}
                  </select>

                  {activeSizes.length === 0 && (
                    <p className="text-xs text-red-600">
                      No active sizes are available for this product.
                    </p>
                  )}
                </div>
              )}
            </>
          )}

          {isEditing && (
            <div className="rounded-lg border border-[#E8D8C3] bg-[#F8F4ED] px-3 py-2 text-sm text-[#806B56]">
              Color and size cannot be changed after a variant is created.
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="variant-sku" className="text-[#4B3621]">
              SKU *
            </Label>

            <input
              id="variant-sku"
              name="sku"
              required
              maxLength={100}
              pattern="[A-Za-z0-9_-]+"
              defaultValue={variant?.sku ?? ""}
              placeholder="e.g. TSHIRT-BLK-M"
              disabled={isSubmitting}
              className={`${CONTROL_CLASS} h-11`}
            />

            <p className="text-xs text-[#806B56]">
              Letters, numbers, underscores, and hyphens only. The SKU is
              normalized to uppercase.
            </p>
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="variant-price" className="text-[#4B3621]">
              Price (USD)
            </Label>

            <input
              id="variant-price"
              name="price"
              type="number"
              min="0"
              step="0.01"
              defaultValue={variant?.price ?? ""}
              placeholder="Leave empty to inherit product price"
              disabled={isSubmitting}
              className={`${CONTROL_CLASS} h-11`}
            />

            <p className="text-xs text-[#806B56]">
              Leave empty to use the product price.
            </p>
          </div>

          {!isEditing && (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="variant-stock" className="text-[#4B3621]">
                Initial Stock
              </Label>

              <input
                id="variant-stock"
                name="stockQuantity"
                type="number"
                min="0"
                max="1000000"
                step="1"
                defaultValue="0"
                disabled={isSubmitting}
                className={`${CONTROL_CLASS} h-11`}
              />
            </div>
          )}

          <label className="flex items-center gap-2 text-sm font-medium text-[#4B3621]">
            <input
              type="checkbox"
              name="isActive"
              defaultChecked={variant?.isActive ?? true}
              disabled={isSubmitting}
              className="size-4 accent-[#A87945]"
            />
            Active
          </label>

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
              disabled={
                isSubmitting ||
                (!isEditing &&
                  (activeColors.length === 0 ||
                    (Boolean(sizeType) && activeSizes.length === 0)))
              }
              className="bg-[#A87945] text-white hover:bg-[#4B3621]"
            >
              {isSubmitting ? "Saving..." : isEditing ? "Save Changes" : "Create Variant"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}