import { baseApi } from "@/lib/api/baseApi";
import type { PaginatedResponse } from "@/lib/api/types";

import type {
  AdminProduct,
  AdminProductDetail,
  AdminProductsListParams,
  AdminProductsTrashParams,
  CreateAdminProductPayload,
  UpdateAdminProductPayload,
  LinkProductColorPayload,
  LinkProductSizePayload,
  SetProductTagsPayload,
} from "../types/adminProductDetail.types";

/**
 * Builds a product resource URL using an encoded product ID.
 *
 * @param productId - Product UUID.
 * @returns Product resource URL.
 */
function productUrl(productId: string): string {
  return `admin/products/${encodeURIComponent(productId)}`;
}

/**
 * Admin product endpoints for product CRUD, lifecycle actions,
 * relationships, listing, trash, and detailed product retrieval.
 */
export const adminProductsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAdminProducts: builder.query<
      PaginatedResponse<AdminProduct>,
      AdminProductsListParams
    >({
      query: (params) => ({
        url: "admin/products",
        params,
      }),
      providesTags: (result) => [
        ...(result?.items ?? []).map(({ id }) => ({
          type: "Product" as const,
          id,
        })),
        { type: "Product" as const, id: "LIST" },
      ],
    }),

    getAdminProductsTrash: builder.query<
      PaginatedResponse<AdminProduct>,
      AdminProductsTrashParams
    >({
      query: (params) => ({
        url: "admin/products/trash",
        params,
      }),
      providesTags: [{ type: "Product", id: "TRASH" }],
    }),

    getAdminProduct: builder.query<AdminProductDetail, string>({
      query: (productId) => productUrl(productId),
      providesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
      ],
    }),

    createAdminProduct: builder.mutation<
      AdminProduct,
      CreateAdminProductPayload
    >({
      query: (body) => ({
        url: "admin/products",
        method: "POST",
        body,
      }),
      invalidatesTags: [
        { type: "Product", id: "LIST" },
        { type: "Product", id: "TRASH" },
      ],
    }),

    updateAdminProduct: builder.mutation<
      AdminProduct,
      { productId: string; body: UpdateAdminProductPayload }
    >({
      query: ({ productId, body }) => ({
        url: productUrl(productId),
        method: "PATCH",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
      ],
    }),

    deleteAdminProduct: builder.mutation<void, string>({
      query: (productId) => ({
        url: productUrl(productId),
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
        { type: "Product", id: "TRASH" },
      ],
    }),

    restoreAdminProduct: builder.mutation<AdminProduct, string>({
      query: (productId) => ({
        url: `${productUrl(productId)}/restore`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
        { type: "Product", id: "TRASH" },
      ],
    }),

    publishAdminProduct: builder.mutation<AdminProduct, string>({
      query: (productId) => ({
        url: `${productUrl(productId)}/publish`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
      ],
    }),

    unpublishAdminProduct: builder.mutation<AdminProduct, string>({
      query: (productId) => ({
        url: `${productUrl(productId)}/unpublish`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
      ],
    }),

    archiveAdminProduct: builder.mutation<AdminProduct, string>({
      query: (productId) => ({
        url: `${productUrl(productId)}/archive`,
        method: "POST",
      }),
      invalidatesTags: (_result, _error, productId) => [
        { type: "Product", id: productId },
        { type: "Product", id: "LIST" },
      ],
    }),

    addAdminProductColor: builder.mutation<
      void,
      { productId: string; body: LinkProductColorPayload }
    >({
      query: ({ productId, body }) => ({
        url: `${productUrl(productId)}/colors`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),

    removeAdminProductColor: builder.mutation<
      void,
      { productId: string; colorId: string }
    >({
      query: ({ productId, colorId }) => ({
        url: `${productUrl(productId)}/colors/${encodeURIComponent(colorId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),

    addAdminProductSize: builder.mutation<
      void,
      { productId: string; body: LinkProductSizePayload }
    >({
      query: ({ productId, body }) => ({
        url: `${productUrl(productId)}/sizes`,
        method: "POST",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),

    removeAdminProductSize: builder.mutation<
      void,
      { productId: string; sizeId: string }
    >({
      query: ({ productId, sizeId }) => ({
        url: `${productUrl(productId)}/sizes/${encodeURIComponent(sizeId)}`,
        method: "DELETE",
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),

    setAdminProductTags: builder.mutation<
      void,
      { productId: string; body: SetProductTagsPayload }
    >({
      query: ({ productId, body }) => ({
        url: `${productUrl(productId)}/tags`,
        method: "PUT",
        body,
      }),
      invalidatesTags: (_result, _error, { productId }) => [
        { type: "Product", id: productId },
      ],
    }),
  }),
});

export const {
  useGetAdminProductsQuery,
  useGetAdminProductsTrashQuery,
  useGetAdminProductQuery,
  useCreateAdminProductMutation,
  useUpdateAdminProductMutation,
  useDeleteAdminProductMutation,
  useRestoreAdminProductMutation,
  usePublishAdminProductMutation,
  useUnpublishAdminProductMutation,
  useArchiveAdminProductMutation,
  useAddAdminProductColorMutation,
  useRemoveAdminProductColorMutation,
  useAddAdminProductSizeMutation,
  useRemoveAdminProductSizeMutation,
  useSetAdminProductTagsMutation,
} = adminProductsApi;