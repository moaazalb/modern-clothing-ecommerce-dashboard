import { baseApi } from "@/lib/api/baseApi";

import type {
  AdminProductVariant,
  CreateAdminProductVariantPayload,
  UpdateAdminProductVariantPayload,
  SetAdminProductVariantStockPayload,
  AdjustAdminProductVariantStockPayload,
} from "../types/adminProductVariants.types";

/**
 * Builds a product variants URL.
 *
 * @param productId - Product UUID.
 * @returns Product variants resource URL.
 */
function variantsUrl(productId: string): string {
  return `admin/products/${encodeURIComponent(productId)}/variants`;
}

/**
 * Builds a single product variant URL.
 *
 * @param productId - Product UUID.
 * @param variantId - Variant UUID.
 * @returns Single variant resource URL.
 */
function variantUrl(productId: string, variantId: string): string {
  return `${variantsUrl(productId)}/${encodeURIComponent(variantId)}`;
}

/**
 * Admin endpoints for product variants and their stock management.
 */
export const adminProductVariantsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProductVariants: builder.query<
      AdminProductVariant[],
      { productId: string }
    >({
      query: ({ productId }) => variantsUrl(productId),
      providesTags: (result, _error, { productId }) => [
        ...(result ?? []).map(({ id }) => ({
          type: "Product" as const,
          id: `VARIANT-${id}`,
        })),
        { type: "Product", id: `VARIANTS-${productId}` },
      ],
    }),

    getAdminProductVariant: builder.query<
      AdminProductVariant,
      { productId: string; variantId: string }
    >({
      query: ({ productId, variantId }) =>
        variantUrl(productId, variantId),
      providesTags: (_result, _error, { variantId }) => [
        { type: "Product", id: `VARIANT-${variantId}` },
      ],
    }),

    createAdminProductVariant: builder.mutation<
      AdminProductVariant,
      { productId: string; body: CreateAdminProductVariantPayload }
    >({
      query: ({ productId, body }) => ({
        url: variantsUrl(productId),
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `VARIANTS-${productId}` },
      ],
    }),

    updateAdminProductVariant: builder.mutation<
      AdminProductVariant,
      {
        productId: string;
        variantId: string;
        body: UpdateAdminProductVariantPayload;
      }
    >({
      query: ({ productId, variantId, body }) => ({
        url: variantUrl(productId, variantId),
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { productId, variantId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `VARIANT-${variantId}` },
        { type: "Product", id: `VARIANTS-${productId}` },
      ],
    }),

    setAdminProductVariantStock: builder.mutation<
      AdminProductVariant,
      {
        productId: string;
        variantId: string;
        body: SetAdminProductVariantStockPayload;
      }
    >({
      query: ({ productId, variantId, body }) => ({
        url: `${variantUrl(productId, variantId)}/stock`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { productId, variantId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `VARIANT-${variantId}` },
        { type: "Product", id: `VARIANTS-${productId}` },
      ],
    }),

    adjustAdminProductVariantStock: builder.mutation<
      AdminProductVariant,
      {
        productId: string;
        variantId: string;
        body: AdjustAdminProductVariantStockPayload;
      }
    >({
      query: ({ productId, variantId, body }) => ({
        url: `${variantUrl(productId, variantId)}/stock/adjust`,
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { productId, variantId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: `VARIANT-${variantId}` },
        { type: "Product", id: `VARIANTS-${productId}` },
      ],
    }),
  }),
});

export const {
  useGetAdminProductVariantsQuery,
  useGetAdminProductVariantQuery,
  useCreateAdminProductVariantMutation,
  useUpdateAdminProductVariantMutation,
  useSetAdminProductVariantStockMutation,
  useAdjustAdminProductVariantStockMutation,
} = adminProductVariantsApi;