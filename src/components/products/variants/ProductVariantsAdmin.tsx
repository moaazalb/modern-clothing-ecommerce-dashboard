"use client";

import { useState } from "react";
import type { ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/admin/ui/PageHeader";
import { DataTable } from "@/components/admin/ui/DataTable";
import type { DataTableColumn } from "@/components/admin/ui/DataTable";
import { ConfirmDialog } from "@/components/admin/ui/ConfirmDialog";

import { VariantFormDialog } from "./VariantFormDialog";
import { VariantStockDialog } from "./VariantStockDialog";

import {
  useAdjustAdminProductVariantStockMutation,
  useCreateAdminProductVariantMutation,
  useGetAdminProductVariantsQuery,
  useSetAdminProductVariantStockMutation,
  useUpdateAdminProductVariantMutation,
} from "@/features/products/api/adminProductVariantsApi";

import type {
  AdminProductVariant,
  CreateAdminProductVariantPayload,
  UpdateAdminProductVariantPayload,
} from "@/features/products/types/adminProductVariants.types";

import type { AdminProductDetail } from "@/features/products/types/adminProductDetail.types";

/**
 * Extracts a readable message from an RTK Query error.
 *
 * @param error - Unknown mutation or query error.
 * @param fallback - Message used when the error has no readable message.
 * @returns A readable error message.
 */
function getErrorMessage(error: unknown, fallback: string): string {
  if (
    typeof error === "object" &&
    error !== null &&
    "data" in error &&
    typeof error.data === "object" &&
    error.data !== null &&
    "message" in error.data
  ) {
    const message = error.data.message;

    if (typeof message === "string") return message;

    if (Array.isArray(message)) return message.join(", ");
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return fallback;
}

interface ProductVariantsAdminProps {
  product: AdminProductDetail;
}

/**
 * Manages product variants, their active status, and stock quantities.
 *
 * @param props - Component props containing the product and its linked options.
 * @returns The product variants management interface.
 */
export function ProductVariantsAdmin({
  product,
}: ProductVariantsAdminProps): ReactElement {
  const {
    data: variants = [],
    isLoading,
    isError,
    error: queryError,
  } = useGetAdminProductVariantsQuery({ productId: product.id });

  const [createVariant, createState] =
    useCreateAdminProductVariantMutation();

  const [updateVariant, updateState] =
    useUpdateAdminProductVariantMutation();

  const [setStock, setStockState] =
    useSetAdminProductVariantStockMutation();

  const [adjustStock, adjustStockState] =
    useAdjustAdminProductVariantStockMutation();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingVariant, setEditingVariant] =
    useState<AdminProductVariant | null>(null);

  const [isStockOpen, setIsStockOpen] = useState(false);
  const [stockVariant, setStockVariant] =
    useState<AdminProductVariant | null>(null);

  const [variantToToggle, setVariantToToggle] =
    useState<AdminProductVariant | null>(null);

  const [formError, setFormError] = useState<string | null>(null);
  const [stockError, setStockError] = useState<string | null>(null);
  const [toggleError, setToggleError] = useState<string | null>(null);

  const isFormSubmitting = createState.isLoading || updateState.isLoading;
  const isStockSubmitting =
    setStockState.isLoading || adjustStockState.isLoading;

  /**
   * Opens the create variant dialog and resets its previous state.
   *
   * @returns Nothing.
   */
  const handleCreateClick = (): void => {
    setEditingVariant(null);
    setFormError(null);
    setIsFormOpen(true);
  };

  /**
   * Opens the edit dialog for the selected variant.
   *
   * @param variant - Variant to edit.
   * @returns Nothing.
   */
  const handleEditClick = (variant: AdminProductVariant): void => {
    setEditingVariant(variant);
    setFormError(null);
    setIsFormOpen(true);
  };

  /**
   * Opens the stock dialog for the selected variant.
   *
   * @param variant - Variant whose stock should be changed.
   * @returns Nothing.
   */
  const handleStockClick = (variant: AdminProductVariant): void => {
    setStockVariant(variant);
    setStockError(null);
    setIsStockOpen(true);
  };

  /**
   * Creates or updates a variant according to the current dialog mode.
   *
   * @param values - Variant create or update request values.
   * @returns A promise resolved after the mutation.
   */
  const handleVariantSubmit = async (
    values:
      | CreateAdminProductVariantPayload
      | UpdateAdminProductVariantPayload,
  ): Promise<void> => {
    setFormError(null);

    try {
      if (editingVariant) {
        await updateVariant({
          productId: product.id,
          variantId: editingVariant.id,
          body: values as UpdateAdminProductVariantPayload,
        }).unwrap();
      } else {
        await createVariant({
          productId: product.id,
          body: values as CreateAdminProductVariantPayload,
        }).unwrap();
      }

      setIsFormOpen(false);
      setEditingVariant(null);
    } catch (error: unknown) {
      setFormError(
        getErrorMessage(error, "Unable to save the product variant."),
      );
    }
  };

  /**
   * Updates stock using either an exact quantity or a relative adjustment.
   *
   * @param update - Selected stock operation and its value.
   * @returns A promise resolved after the mutation.
   */
  const handleStockSubmit = async (
    update:
      | { mode: "set"; stockQuantity: number }
      | { mode: "adjust"; delta: number },
  ): Promise<void> => {
    if (!stockVariant) return;

    setStockError(null);

    try {
      if (update.mode === "set") {
        await setStock({
          productId: product.id,
          variantId: stockVariant.id,
          body: { stockQuantity: update.stockQuantity },
        }).unwrap();
      } else {
        await adjustStock({
          productId: product.id,
          variantId: stockVariant.id,
          body: { delta: update.delta },
        }).unwrap();
      }

      setIsStockOpen(false);
      setStockVariant(null);
    } catch (error: unknown) {
      setStockError(
        getErrorMessage(error, "Unable to update variant stock."),
      );
    }
  };

  /**
   * Confirms and applies the active status change for a variant.
   *
   * The backend may reject deactivation when this is the last active
   * variant of an active product.
   *
   * @returns A promise resolved after the mutation.
   */
  const handleToggleConfirm = async (): Promise<void> => {
    if (!variantToToggle) return;

    setToggleError(null);

    try {
      await updateVariant({
        productId: product.id,
        variantId: variantToToggle.id,
        body: { isActive: !variantToToggle.isActive },
      }).unwrap();

      setVariantToToggle(null);
    } catch (error: unknown) {
      setToggleError(
        getErrorMessage(error, "Unable to update variant status."),
      );
    }
  };

  /**
   * Finds a readable color name for a variant.
   *
   * @param colorId - Linked color identifier.
   * @returns Color name or a fallback label.
   */
  const getColorName = (colorId: string): string => {
    return product.colors.find((color) => color.id === colorId)?.name ?? "Unknown";
  };

  /**
   * Finds a readable size name for a variant.
   *
   * @param sizeId - Linked size identifier.
   * @returns Size name or a fallback label.
   */
  const getSizeName = (sizeId: string | null): string => {
    if (!sizeId) return "—";

    return product.sizes.find((size) => size.id === sizeId)?.name ?? "Unknown";
  };

  const columns: readonly DataTableColumn<AdminProductVariant>[] = [
    {
      header: "SKU",
      cell: (variant) => (
        <span className="font-semibold text-[#4B3621]">{variant.sku}</span>
      ),
    },
    {
      header: "Color",
      cell: (variant) => (
        <span className="text-[#4B3621]">
          {getColorName(variant.colorId)}
        </span>
      ),
    },
    {
      header: "Size",
      cell: (variant) => (
        <span className="text-[#4B3621]">
          {getSizeName(variant.sizeId)}
        </span>
      ),
    },
    {
      header: "Price",
      cell: (variant) => (
        <div className="flex flex-col">
          <span className="font-medium text-[#4B3621]">
            ${variant.effectivePrice}
          </span>

          {variant.price === null && (
            <span className="text-xs text-[#806B56]">Product price</span>
          )}
        </div>
      ),
    },
    {
      header: "Stock",
      cell: (variant) => (
        <span className="font-semibold tabular-nums text-[#4B3621]">
          {variant.stockQuantity}
        </span>
      ),
    },
    {
      header: "Status",
      cell: (variant) => (
        <span
          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
            variant.isActive
              ? "bg-green-50 text-green-700"
              : "bg-[#F8F4ED] text-[#806B56]"
          }`}
        >
          {variant.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      header: "Actions",
      className: "w-[250px]",
      cell: (variant) => (
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleEditClick(variant)}
          >
            Edit
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleStockClick(variant)}
          >
            Stock
          </Button>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setToggleError(null);
              setVariantToToggle(variant);
            }}
          >
            {variant.isActive ? "Deactivate" : "Activate"}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Product Variants"
        description="Manage product SKUs, prices, availability, and stock."
        actions={
          <Button
            type="button"
            onClick={handleCreateClick}
            className="bg-[#A87945] text-white hover:bg-[#4B3621]"
          >
            Add Variant
          </Button>
        }
      />

      {isError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {getErrorMessage(queryError, "Unable to load product variants.")}
        </div>
      )}

      {!isLoading && !isError && variants.length === 0 && (
        <div className="rounded-xl border border-dashed border-[#D6B58A] bg-[#FFFEFC] px-5 py-10 text-center">
          <h3 className="font-semibold text-[#4B3621]">
            No variants yet
          </h3>

          <p className="mt-1 text-sm text-[#806B56]">
            Add the first variant for this product.
          </p>

          <Button
            type="button"
            onClick={handleCreateClick}
            className="mt-4 bg-[#A87945] text-white hover:bg-[#4B3621]"
          >
            Add Variant
          </Button>
        </div>
      )}

      {(isLoading || variants.length > 0) && (
        <DataTable
          caption="Product variants"
          columns={columns}
          rows={variants}
          getRowKey={(variant) => variant.id}
          isDimmed={isLoading}
        />
      )}

      <VariantFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        variant={editingVariant}
        colors={product.colors}
        sizes={product.sizes}
        sizeType={product.sizeType}
        isSubmitting={isFormSubmitting}
        errorMessage={formError}
        onSubmit={handleVariantSubmit}
      />

      <VariantStockDialog
        open={isStockOpen}
        onOpenChange={setIsStockOpen}
        variant={stockVariant}
        isSubmitting={isStockSubmitting}
        errorMessage={stockError}
        onSubmit={handleStockSubmit}
      />

      <ConfirmDialog
        open={variantToToggle !== null}
        onOpenChange={(open) => {
          if (!open) {
            setVariantToToggle(null);
            setToggleError(null);
          }
        }}
        title={
          variantToToggle?.isActive
            ? "Deactivate Variant"
            : "Activate Variant"
        }
        description={
          variantToToggle?.isActive
            ? "Are you sure you want to deactivate this variant? The backend may prevent deactivating the last active variant of an active product."
            : "Are you sure you want to activate this variant?"
        }
        confirmLabel={
          variantToToggle?.isActive ? "Deactivate" : "Activate"
        }
        isLoading={updateState.isLoading}
        errorMessage={toggleError}
        onConfirm={handleToggleConfirm}
      />
    </div>
  );
}