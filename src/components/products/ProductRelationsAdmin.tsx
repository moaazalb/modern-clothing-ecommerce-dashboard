"use client";

import { useState } from "react";

import {
  useGetAdminColorsQuery,
  useGetAdminSizesQuery,
  useGetAdminTagsQuery,
} from "@/features/catalog/api/adminCatalogApi";

import {
  useAddAdminProductColorMutation,
  useRemoveAdminProductColorMutation,
  useAddAdminProductSizeMutation,
  useRemoveAdminProductSizeMutation,
  useSetAdminProductTagsMutation,
} from "@/features/products/api/adminProductsApi";

import type { AdminProductDetail } from "@/features/products/types/adminProductDetail.types";

/**
 * Product relationship management component.
 *
 * @param props - Full product details used to manage linked resources.
 * @returns Product colors, sizes, and tags management section.
 */
export function ProductRelationsAdmin({
  product,
}: {
  product: AdminProductDetail;
}) {
  const [selectedColorId, setSelectedColorId] = useState("");
  const [selectedSizeId, setSelectedSizeId] = useState("");
  const [selectedTagIds, setSelectedTagIds] = useState<string[]>(
    product.tags.map((tag) => tag.id),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const colorsQuery = useGetAdminColorsQuery({
    page: 1,
    limit: 100,
    isActive: true,
  });

  const sizesQuery = useGetAdminSizesQuery({
    page: 1,
    limit: 100,
    isActive: true,
    ...(product.sizeType ? { sizeType: product.sizeType } : {}),
  });

  const tagsQuery = useGetAdminTagsQuery({
    page: 1,
    limit: 100,
  });

  const [addColor, addColorState] = useAddAdminProductColorMutation();
  const [removeColor, removeColorState] = useRemoveAdminProductColorMutation();
  const [addSize, addSizeState] = useAddAdminProductSizeMutation();
  const [removeSize, removeSizeState] = useRemoveAdminProductSizeMutation();
  const [setTags, setTagsState] = useSetAdminProductTagsMutation();

  /**
   * Clears previous feedback messages.
   */
  function clearFeedback(): void {
    setErrorMessage(null);
    setSuccessMessage(null);
  }

  /**
   * Adds a selected color to the product.
   */
  async function handleAddColor(): Promise<void> {
    if (!selectedColorId) {
      return;
    }

    clearFeedback();

    try {
      await addColor({
        productId: product.id,
        body: { colorId: selectedColorId },
      }).unwrap();

      setSelectedColorId("");
      setSuccessMessage("The color was linked to the product.");
    } catch {
      setErrorMessage(
        "The color could not be linked. Please ensure it is active and not already linked.",
      );
    }
  }

  /**
   * Removes a color from the product.
   *
   * @param colorId - Color UUID.
   */
  async function handleRemoveColor(colorId: string): Promise<void> {
    clearFeedback();

    try {
      await removeColor({
        productId: product.id,
        colorId,
      }).unwrap();

      setSuccessMessage("The color has been removed from the product.");
    } catch {
      setErrorMessage(
        "The color could not be removed. It may be used in one of the Variants or images.",
      );
    }
  }

  /**
   * Adds a selected size to the product.
   */
  async function handleAddSize(): Promise<void> {
    if (!selectedSizeId) {
      return;
    }

    clearFeedback();

    try {
      await addSize({
        productId: product.id,
        body: { sizeId: selectedSizeId },
      }).unwrap();

      setSelectedSizeId("");
      setSuccessMessage("The size has been linked to the product.");
    } catch {
      setErrorMessage(
        "The size could not be matched. Check the size system and size status.",
      );
    }
  }

  /**
   * Removes a size from the product.
   *
   * @param sizeId - Size UUID.
   */
  async function handleRemoveSize(sizeId: string): Promise<void> {
    clearFeedback();

    try {
      await removeSize({
        productId: product.id,
        sizeId,
      }).unwrap();

      setSuccessMessage("The size has been removed from the product.");
    } catch {
      setErrorMessage(
        "The size could not be removed because it may have been used in one of the Variants.",
      );
    }
  }

  /**
   * Replaces all product tags with the selected tag IDs.
   */
  async function handleSaveTags(): Promise<void> {
    clearFeedback();

    try {
      await setTags({
        productId: product.id,
        body: { tagIds: selectedTagIds },
      }).unwrap();

      setSuccessMessage("The product tags were updated.");
    } catch {
      setErrorMessage(
        "The tags could not be updated. Make sure all selected tags are active.",
      );
    }
  }

  /**
   * Updates the selected tag IDs from a multi-select control.
   *
   * @param values - Selected tag IDs.
   */
  function handleTagSelection(values: string[]): void {
    setSelectedTagIds(values);
  }

  const linkedColorIds = new Set(product.colors.map((color) => color.id));
  const linkedSizeIds = new Set(product.sizes.map((size) => size.id));

  const availableColors = (colorsQuery.data?.items ?? []).filter(
    (color) => !linkedColorIds.has(color.id),
  );

  const availableSizes = (sizesQuery.data?.items ?? []).filter(
    (size) => !linkedSizeIds.has(size.id),
  );

  const isBusy =
    addColorState.isLoading ||
    removeColorState.isLoading ||
    addSizeState.isLoading ||
    removeSizeState.isLoading ||
    setTagsState.isLoading;

  return (
    <section className="space-y-6 rounded-xl border border-[#E8D8C3] bg-white p-5">
      <div>
        <h2 className="text-lg font-semibold text-[#4B3621]">
          Product Relations
        </h2>
        <p className="mt-1 text-sm text-[#806B56]">
          Manage the colors, sizes, and tags linked to the product.
        </p>
      </div>

      {errorMessage && (
        <p
          className="rounded-md bg-red-50 p-3 text-sm text-red-700"
          role="alert"
        >
          {errorMessage}
        </p>
      )}

      {successMessage && (
        <p
          className="rounded-md bg-green-50 p-3 text-sm text-green-700"
          role="status"
        >
          {successMessage}
        </p>
      )}

      {/* Colors */}
      <div className="space-y-3">
        <h3 className="font-medium text-[#4B3621]">Colors</h3>

        <div className="flex flex-wrap gap-2">
          <select
            className="min-w-48 rounded-md border border-[#D6B58A] bg-white px-3 py-2 text-sm"
            onChange={(event) => setSelectedColorId(event.target.value)}
            value={selectedColorId}
          >
            <option value="">Select a color to add</option>
            {availableColors.map((color) => (
              <option key={color.id} value={color.id}>
                {color.name}
              </option>
            ))}
          </select>

          <button
            className="rounded-md bg-[#4B3621] px-3 py-2 text-sm text-white disabled:opacity-50"
            disabled={!selectedColorId || isBusy}
            onClick={() => void handleAddColor()}
            type="button"
          >
            Add color
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {product.colors.map((color) => (
            <span
              className="inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] px-3 py-1.5 text-sm text-[#4B3621]"
              key={color.id}
            >
              <span
                aria-hidden="true"
                className="h-3 w-3 rounded-full border border-black/10"
                style={{ backgroundColor: color.hexCode }}
              />
              {color.name}
              <button
                aria-label={`Remove color ${color.name}`}
                className="text-red-700"
                disabled={isBusy}
                onClick={() => void handleRemoveColor(color.id)}
                type="button"
              >
                ×
              </button>
            </span>
          ))}

          {product.colors.length === 0 && (
            <p className="text-sm text-[#806B56]">No colors are linked yet.</p>
          )}
        </div>
      </div>

      {/* Sizes */}
      <div className="border-t border-[#E8D8C3] pt-5">
        <h3 className="mb-3 font-medium text-[#4B3621]">Sizes</h3>

        {product.sizeType ? (
          <>
            <div className="flex flex-wrap gap-2">
              <select
                className="min-w-48 rounded-md border border-[#D6B58A] bg-white px-3 py-2 text-sm"
                onChange={(event) => setSelectedSizeId(event.target.value)}
                value={selectedSizeId}
              >
                <option value="">Select a size to add</option>
                {availableSizes.map((size) => (
                  <option key={size.id} value={size.id}>
                    {size.name} ({size.code})
                  </option>
                ))}
              </select>

              <button
                className="rounded-md bg-[#4B3621] px-3 py-2 text-sm text-white disabled:opacity-50"
                disabled={!selectedSizeId || isBusy}
                onClick={() => void handleAddSize()}
                type="button"
              >
                Add size
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {product.sizes.map((size) => (
                <span
                  className="inline-flex items-center gap-2 rounded-full border border-[#E8D8C3] px-3 py-1.5 text-sm text-[#4B3621]"
                  key={size.id}
                >
                  {size.name}
                  <button
                    aria-label={`Remove size ${size.name}`}
                    className="text-red-700"
                    disabled={isBusy}
                    onClick={() => void handleRemoveSize(size.id)}
                    type="button"
                  >
                    ×
                  </button>
                </span>
              ))}

              {product.sizes.length === 0 && (
                <p className="text-sm text-[#806B56]">
                  No sizes are linked yet.
                </p>
              )}
            </div>
          </>
        ) : (
          <p className="text-sm text-[#806B56]">
            This product does not use a size system.
          </p>
        )}
      </div>

      {/* Tags */}
      <div className="border-t border-[#E8D8C3] pt-5">
        <h3 className="mb-3 font-medium text-[#4B3621]">Tags</h3>

        <select
          className="min-h-32 w-full rounded-md border border-[#D6B58A] bg-white p-3 text-sm"
          multiple
          onChange={(event) =>
            handleTagSelection(
              Array.from(event.target.selectedOptions).map(
                (option) => option.value,
              ),
            )
          }
          value={selectedTagIds}
        >
          {(tagsQuery.data?.items ?? []).map((tag) => (
            <option key={tag.id} value={tag.id}>
              {tag.name}
            </option>
          ))}
        </select>

        <p className="mt-1 text-xs text-[#806B56]">
          Use Ctrl or Command to select more than one tag.
        </p>

        <button
          className="mt-3 rounded-md bg-[#4B3621] px-4 py-2 text-sm text-white disabled:opacity-50"
          disabled={isBusy || tagsQuery.isLoading}
          onClick={() => void handleSaveTags()}
          type="button"
        >
          Save tags
        </button>
      </div>
    </section>
  );
}
